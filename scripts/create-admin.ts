/**
 * Create (or reset the password of) an admin login for a store.
 *
 *   npx tsx scripts/create-admin.ts throttle-moto
 *
 * Prompts for the email and password in the terminal, so the password never
 * ends up in shell history or source files. Uses DATABASE_URL from .env.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import readline from "node:readline";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

function ask(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (hidden) {
    // Echo "*" instead of the typed characters.
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => {
      if (s.startsWith(question)) out.output.write(question);
      else if (s === "\r\n" || s === "\n") out.output.write("\n");
      else out.output.write("*".repeat(s.length));
    };
  }
  return new Promise((resolve) =>
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    })
  );
}

async function main() {
  const storeSlug = process.argv[2] ?? "throttle-moto";
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

  try {
    const store = await prisma.store.findUnique({ where: { slug: storeSlug } });
    if (!store) throw new Error(`No store with slug "${storeSlug}".`);

    console.log(`Creating an admin login for "${store.name}".`);
    const email = (await ask("Email: ")).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("That doesn't look like an email address.");

    const password = await ask("Password (min 8 characters): ", true);
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    const confirm = await ask("Repeat password: ", true);
    if (password !== confirm) throw new Error("Passwords don't match.");

    const passwordHash = await bcrypt.hash(password, 10);
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash, storeId: store.id },
      create: { email, passwordHash, storeId: store.id },
    });

    console.log(
      `${existing ? "Updated" : "Created"} admin ${email} for ${store.name}. Sign in at /admin/login.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
