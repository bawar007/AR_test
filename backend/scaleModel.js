import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export async function measureModel(glbBuffer) {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.parse(
      glbBuffer,
      "",
      (gltf) => {
        const scene = gltf.scene || gltf.scenes[0];
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        resolve({ width: size.x, height: size.y, length: size.z });
      },
      reject
    );
  });
}

export function computeScaleFactor(actualDims, targetDims) {
  const fx = targetDims.width / actualDims.width;
  const fy = targetDims.height / actualDims.height;
  const fz = targetDims.length / actualDims.length;
  return (fx + fy + fz) / 3;
}
