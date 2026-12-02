import * as THREE from "three";
import type { VehicleKit, VehicleModel } from "./vehicle-kit";

/** Sport scooter / motorcycle, ~3.3 units long, front facing +x. */
export function buildMotorcycle(kit: VehicleKit): VehicleModel {
  const { group, add, tube, ellipsoid, v, mat } = kit;
  const { body, accent, chrome, darkMetal, rubber, leather, glass, headlight, taillight } = mat;

  // Wheels
  const WHEEL_Y = 0.62;
  const wheels: THREE.Group[] = [];
  const makeWheel = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, WHEEL_Y, 0);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 20, 64), rubber);
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 12, 64), accent);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 20), accent);
    hub.rotation.x = Math.PI / 2;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.015, 40), chrome);
    disc.rotation.x = Math.PI / 2;
    disc.position.z = 0.09;
    g.add(tire, rimRing, hub, disc);
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.32, 0.05), accent);
      const angle = (i / 5) * Math.PI * 2;
      spoke.position.set(Math.sin(angle) * 0.2, Math.cos(angle) * 0.2, 0);
      spoke.rotation.z = -angle;
      g.add(spoke);
    }
    g.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = true;
    });
    group.add(g);
    wheels.push(g);
  };
  makeWheel(-1.3);
  makeWheel(1.3);

  // Front fender
  const fender = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 10, 32, Math.PI * 0.55), body);
  fender.scale.z = 2.4;
  fender.position.set(1.3, WHEEL_Y, 0);
  fender.rotation.z = Math.PI * 0.28;
  add(fender);

  // Forks and steering head
  const head = v(0.95, 1.72);
  for (const z of [-0.12, 0.12]) {
    tube(v(1.3, WHEEL_Y, z), v(head.x, head.y, z), 0.035, chrome);
  }
  tube(v(1.04, 1.45), head.clone().add(v(-0.05, 0.12)), 0.06, darkMetal);

  // Frame, swingarm and engine
  tube(head, v(-0.25, 0.85), 0.05, darkMetal);
  tube(v(0.9, 1.6), v(0.25, 0.55), 0.045, darkMetal);
  tube(v(-0.25, 0.85), v(-1.0, 1.3), 0.035, darkMetal);
  for (const z of [-0.14, 0.14]) {
    tube(v(-1.3, WHEEL_Y, z), v(-0.25, 0.8, z), 0.04, accent);
  }
  tube(v(-0.95, 0.75, 0.16), v(-0.55, 1.3, 0.16), 0.04, accent); // shock
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.42), darkMetal);
  engine.position.set(0.15, 0.78, 0);
  add(engine);
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.42, 24), chrome);
  cylinder.position.set(0.42, 1.05, 0);
  cylinder.rotation.z = -0.5;
  add(cylinder);

  // Bodywork
  ellipsoid([0.3, 1.45, 0], [0.62, 0.3, 0.36], body, -0.12); // tank
  ellipsoid([1.08, 1.5, 0], [0.4, 0.28, 0.27], body, 0.55); // front fairing
  ellipsoid([0.55, 1.05, 0], [0.56, 0.26, 0.25], body, 0.35); // lower fairing
  ellipsoid([-1.0, 1.4, 0], [0.62, 0.17, 0.23], body, 0.22); // tail
  const seat = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.8, 8, 20), leather);
  seat.rotation.z = Math.PI / 2 + 0.08;
  seat.scale.set(1, 1, 1.35);
  seat.position.set(-0.45, 1.55, 0);
  add(seat);
  ellipsoid([1.15, 1.9, 0], [0.26, 0.14, 0.2], glass, 0.95); // windscreen

  // Lights
  ellipsoid([1.46, 1.48, 0], [0.06, 0.09, 0.14], headlight);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.2), taillight);
  tail.position.set(-1.6, 1.5, 0);
  add(tail);

  // Handlebar
  tube(v(0.88, 1.92, -0.42), v(0.88, 1.92, 0.42), 0.025, darkMetal);
  for (const z of [-0.42, 0.42]) {
    tube(v(0.88, 1.92, z), v(0.88, 1.92, z + Math.sign(z) * 0.12), 0.04, rubber);
  }

  // Exhaust
  tube(v(0.2, 0.55, 0.22), v(-0.55, 0.62, 0.26), 0.045, chrome);
  const muffler = tube(v(-0.55, 0.62, 0.26), v(-1.25, 1.0, 0.28), 0.1, chrome);
  muffler.scale.x = 1.15;

  return {
    wheels,
    target: new THREE.Vector3(0, 0.95, 0),
    camera: new THREE.Vector3(3.5, 1.65, 3.9),
  };
}
