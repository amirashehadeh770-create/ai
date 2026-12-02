import * as THREE from "three";

export type Vec3Tuple = [number, number, number];

/** Materials and helpers shared by the procedural vehicle builders. */
export type VehicleKit = ReturnType<typeof createVehicleKit>;

export type VehicleModel = {
  /** Groups spun around their local z axis to animate the wheels. */
  wheels: THREE.Object3D[];
  /** Point the camera orbits around. */
  target: THREE.Vector3;
  /** Initial camera position. */
  camera: THREE.Vector3;
};

export function createVehicleKit(group: THREE.Group, bodyColor: THREE.Color, accentColor: THREE.ColorRepresentation) {
  const mat = {
    body: new THREE.MeshPhysicalMaterial({
      color: bodyColor.clone(),
      metalness: 0.55,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    /** Store accent: rims, spokes, trim. */
    accent: new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.9, roughness: 0.25 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.12 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x2b2f31, metalness: 0.8, roughness: 0.45 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x111213, metalness: 0, roughness: 0.85 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x18191a, metalness: 0.1, roughness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x9fb8b3,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.6,
      transparent: true,
      opacity: 0.45,
    }),
    tintedGlass: new THREE.MeshPhysicalMaterial({
      color: 0x0d1514,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
    }),
    headlight: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 2 }),
    taillight: new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2a1f, emissiveIntensity: 1.6 }),
  };

  const add = <T extends THREE.Mesh>(mesh: T, parent: THREE.Object3D = group) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /** Cylinder spanning two points. */
  const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, material: THREE.Material) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 16), material);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return add(mesh);
  };

  const ellipsoid = (pos: Vec3Tuple, scale: Vec3Tuple, material: THREE.Material, rotZ = 0) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), material);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.z = rotZ;
    return add(mesh);
  };

  const box = (pos: Vec3Tuple, size: Vec3Tuple, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...pos);
    return add(mesh);
  };

  const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

  return { group, mat, add, tube, ellipsoid, box, v };
}
