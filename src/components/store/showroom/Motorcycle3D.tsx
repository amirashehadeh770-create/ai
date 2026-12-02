"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Interactive, procedurally built 3D motorcycle (no model files needed).
 * It slowly auto-rotates and can be dragged to orbit. `color` tints the
 * bodywork and animates smoothly when it changes.
 */
export default function Motorcycle3D({ color, className }: { color: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const targetColor = useRef(new THREE.Color(color));

  useEffect(() => {
    targetColor.current.set(color);
  }, [color]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // WebGL unavailable: leave the slot empty.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.touchAction = "pan-y";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(3.5, 1.65, 3.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.5;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 1.4;

    // Lights
    scene.add(new THREE.HemisphereLight(0xcfe9e2, 0x0c1615, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 3;
    key.shadow.camera.bottom = -3;
    key.shadow.radius = 6;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xd4bd8a, 1.6);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    // Materials
    const body = new THREE.MeshPhysicalMaterial({
      color: targetColor.current.clone(),
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const gold = new THREE.MeshStandardMaterial({ color: 0xc9a86a, metalness: 1, roughness: 0.25 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.12 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x2b2f31, metalness: 0.8, roughness: 0.45 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x111213, metalness: 0, roughness: 0.85 });
    const leather = new THREE.MeshStandardMaterial({ color: 0x18191a, metalness: 0.1, roughness: 0.6 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x9fb8b3,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.6,
      transparent: true,
      opacity: 0.45,
    });
    const headlight = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 2 });
    const taillight = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2a1f, emissiveIntensity: 1.6 });

    const bike = new THREE.Group();
    scene.add(bike);

    const add = (mesh: THREE.Mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bike.add(mesh);
      return mesh;
    };

    /** Cylinder spanning two points. */
    const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => {
      const dir = new THREE.Vector3().subVectors(b, a);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 16), mat);
      mesh.position.copy(a).addScaledVector(dir, 0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return add(mesh);
    };

    const ellipsoid = (pos: [number, number, number], scale: [number, number, number], mat: THREE.Material, rotZ = 0) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), mat);
      mesh.position.set(...pos);
      mesh.scale.set(...scale);
      mesh.rotation.z = rotZ;
      return add(mesh);
    };

    const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

    // Wheels
    const WHEEL_Y = 0.62;
    const wheels: THREE.Group[] = [];
    const makeWheel = (x: number) => {
      const g = new THREE.Group();
      g.position.set(x, WHEEL_Y, 0);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.13, 20, 64), rubber);
      const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.035, 12, 64), gold);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 20), gold);
      hub.rotation.x = Math.PI / 2;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.015, 40), chrome);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = 0.09;
      g.add(tire, rimRing, hub, disc);
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.32, 0.05), gold);
        const angle = (i / 5) * Math.PI * 2;
        spoke.position.set(Math.sin(angle) * 0.2, Math.cos(angle) * 0.2, 0);
        spoke.rotation.z = -angle;
        g.add(spoke);
      }
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.castShadow = true;
      });
      bike.add(g);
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
      tube(v(-1.3, WHEEL_Y, z), v(-0.25, 0.8, z), 0.04, gold);
    }
    tube(v(-0.95, 0.75, 0.16), v(-0.55, 1.3, 0.16), 0.04, gold); // shock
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

    // Soft ground shadow
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.45 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    bike.position.y = 0.0;
    bike.rotation.y = 0.5;

    // Sizing
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Only render while on screen
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    const clock = new THREE.Clock();
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      body.color.lerp(targetColor.current, 1 - Math.exp(-dt * 6));
      if (!reduceMotion) {
        for (const w of wheels) w.rotation.z -= dt * 1.5;
        bike.position.y = Math.sin(clock.elapsedTime * 1.6) * 0.012;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => m.dispose());
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}
