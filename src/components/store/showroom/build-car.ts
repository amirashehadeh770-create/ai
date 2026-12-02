import * as THREE from "three";
import type { VehicleKit, VehicleModel } from "./vehicle-kit";

const WHEEL_R = 0.36;
const AXLE_X = 1.35;
const TRACK_Z = 0.82;

/** Low sports coupe, ~4.3 units long, front facing +x. */
export function buildCar(kit: VehicleKit): VehicleModel {
  const { group, add, box, ellipsoid, tube, v, mat } = kit;
  const { body, chrome, darkMetal, rubber, tintedGlass, headlight, taillight, accent } = mat;

  // Lower body: side profile with wheel arches, extruded across the width.
  const arch = WHEEL_R + 0.1;
  const profile = new THREE.Shape();
  profile.moveTo(-2.0, 0.3);
  profile.lineTo(-AXLE_X - arch, 0.3);
  profile.absarc(-AXLE_X, WHEEL_R, arch, Math.PI, 0, true);
  profile.lineTo(AXLE_X - arch, 0.3);
  profile.absarc(AXLE_X, WHEEL_R, arch, Math.PI, 0, true);
  profile.lineTo(2.0, 0.3);
  profile.quadraticCurveTo(2.18, 0.32, 2.14, 0.52);
  profile.quadraticCurveTo(2.08, 0.7, 1.8, 0.75);
  profile.quadraticCurveTo(1.1, 0.84, 0.5, 0.86);
  profile.lineTo(-1.3, 0.9);
  profile.quadraticCurveTo(-1.95, 0.93, -2.08, 0.82);
  profile.quadraticCurveTo(-2.16, 0.6, -2.1, 0.42);
  profile.quadraticCurveTo(-2.08, 0.3, -2.0, 0.3);

  const lower = new THREE.ExtrudeGeometry(profile, {
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 8,
    curveSegments: 32,
  });
  lower.translate(0, 0, -0.75);
  add(new THREE.Mesh(lower, body));

  // Greenhouse: tinted glass canopy with a body-coloured roof panel.
  const cabin = new THREE.Shape();
  cabin.moveTo(0.55, 0.86);
  cabin.quadraticCurveTo(0.05, 1.18, -0.3, 1.28);
  cabin.lineTo(-0.95, 1.28);
  cabin.quadraticCurveTo(-1.45, 1.18, -1.8, 0.9);
  cabin.lineTo(0.55, 0.86);
  const cabinGeo = new THREE.ExtrudeGeometry(cabin, {
    depth: 1.1,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 8,
    curveSegments: 24,
  });
  cabinGeo.translate(0, 0, -0.55);
  add(new THREE.Mesh(cabinGeo, tintedGlass));
  box([-0.62, 1.35, 0], [0.75, 0.04, 1.2], body);

  // Front: grille, splitter, headlights
  box([2.17, 0.42, 0], [0.06, 0.16, 1.0], darkMetal);
  box([2.05, 0.2, 0], [0.4, 0.04, 1.6], darkMetal);
  for (const z of [-0.62, 0.62]) {
    const lamp = box([2.04, 0.64, z], [0.16, 0.06, 0.36], headlight);
    lamp.rotation.z = -0.35;
  }

  // Rear: light bar, diffuser, exhausts, wing
  box([-2.14, 0.72, 0], [0.04, 0.05, 1.5], taillight);
  box([-2.08, 0.28, 0], [0.3, 0.1, 1.3], darkMetal);
  for (const z of [-0.38, 0.38]) {
    tube(v(-2.0, 0.34, z), v(-2.24, 0.34, z), 0.06, chrome);
  }
  for (const z of [-0.6, 0.6]) {
    tube(v(-1.85, 0.92, z), v(-1.92, 1.12, z), 0.025, darkMetal);
  }
  box([-1.95, 1.14, 0], [0.38, 0.035, 1.75], body);

  // Side mirrors and accent side stripe
  for (const z of [-0.95, 0.95]) {
    ellipsoid([0.35, 0.98, z], [0.1, 0.06, 0.06], body);
    box([0.0, 0.5, z * 0.94], [2.0, 0.025, 0.01], accent);
  }

  // Wheels: wide tyres, dark rims with accent spokes
  const wheels: THREE.Group[] = [];
  for (const x of [-AXLE_X, AXLE_X]) {
    for (const side of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(x, WHEEL_R, side * TRACK_Z);
      const tyre = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.26, 40), rubber);
      tyre.rotation.x = Math.PI / 2;
      add(tyre, g);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.27, 40), darkMetal);
      rim.rotation.x = Math.PI / 2;
      add(rim, g);
      const face = side * 0.14;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 20), accent);
      hub.rotation.x = Math.PI / 2;
      hub.position.z = face;
      add(hub, g);
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.02), accent);
        spoke.position.set(Math.sin(angle) * 0.12, Math.cos(angle) * 0.12, face);
        spoke.rotation.z = -angle;
        add(spoke, g);
      }
      group.add(g);
      wheels.push(g);
    }
  }

  return {
    wheels,
    target: new THREE.Vector3(0, 0.6, 0),
    camera: new THREE.Vector3(5.1, 2.3, 5.6),
  };
}
