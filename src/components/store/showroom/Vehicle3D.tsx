"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createVehicleKit } from "./vehicle-kit";
import { buildMotorcycle } from "./build-motorcycle";
import { buildCar } from "./build-car";
import type { ShowroomVehicle } from "@/lib/store-themes";

const BUILDERS = { motorcycle: buildMotorcycle, car: buildCar };

/**
 * Interactive, procedurally built 3D vehicle (no model files needed).
 * It slowly auto-rotates and can be dragged to orbit. `color` tints the
 * bodywork and animates smoothly when it changes.
 */
export default function Vehicle3D({
  kind,
  color,
  accent,
  className,
}: {
  kind: ShowroomVehicle;
  color: string;
  /** Store accent colour used for rims, trim and the rim light. */
  accent: string;
  className?: string;
}) {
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

    // Lights
    scene.add(new THREE.HemisphereLight(0xcfe9e2, 0x0c1615, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -3.5;
    key.shadow.camera.right = 3.5;
    key.shadow.camera.top = 3.5;
    key.shadow.camera.bottom = -3.5;
    key.shadow.radius = 6;
    scene.add(key);
    const rim = new THREE.DirectionalLight(accent, 1.6);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    // Vehicle
    const group = new THREE.Group();
    scene.add(group);
    const kit = createVehicleKit(group, targetColor.current, accent);
    const model = BUILDERS[kind](kit);
    group.rotation.y = 0.5;

    // Soft ground shadow
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.45 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Camera + controls
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.copy(model.camera);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(model.target);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.5;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 1.4;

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
      kit.mat.body.color.lerp(targetColor.current, 1 - Math.exp(-dt * 6));
      if (!reduceMotion) {
        for (const w of model.wheels) w.rotation.z -= dt * 1.5;
        group.position.y = Math.sin(clock.elapsedTime * 1.6) * 0.012;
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
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      Object.values(kit.mat).forEach((m) => m.dispose());
      ground.material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [kind, accent]);

  return <div ref={hostRef} className={className} />;
}
