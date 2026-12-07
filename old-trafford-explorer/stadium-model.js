import * as T from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';

async function readAsset(name) {
  const response = await fetch(new URL(`./model/${name}`, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${name} (${response.status})`);
  if (!name.endsWith('.gz')) return response.json();
  if (!response.body) throw new Error(`Missing data for ${name}`);
  const decompressed = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(decompressed).arrayBuffer();
}

function extractPrototypes(root) {
  const originals = new Map();
  root.traverse((object) => {
    if (object.userData.name) originals.set(object.userData.name, object);
  });
  return Array.from({ length: 8 }, (_, i) => {
    const name = `${String(i).padStart(2, '0')} Stadium seat prototype`;
    const prototype = originals.get(name);
    if (!prototype) throw new Error(`Missing seat prototype ${i}`);
    const parts = [];
    prototype.traverse((object) => {
      if (object.isMesh) parts.push(object);
    });
    prototype.removeFromParent();
    const seatBody = parts.find((part) => part.material.name === `seat prototype ${i}`);
    if (!seatBody) throw new Error(`Missing material for seat prototype ${i}`);
    return { parts, material: seatBody.material };
  });
}

function distantSeatGeometry() {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute([
    -.20, .41, -.105, .20, .41, -.105, .20, .79, -.095, -.20, .79, -.095,
    -.20, .41, -.105, .20, .41, -.105, .20, .43, .235, -.20, .43, .235,
  ], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  geometry.computeVertexNormals();
  return geometry;
}

function addSeating(root, layout, groups) {
  const prototypes = extractPrototypes(root);
  const geometry = distantSeatGeometry();
  const materials = prototypes.map(({ material }) => {
    const distant = material.clone();
    distant.side = T.DoubleSide;
    return distant;
  });
  const data = new DataView(layout);
  const transform = new T.Object3D();
  const position = new T.Vector3();
  const sections = [];
  let offset = 0;
  for (const { name, count } of groups) {
    const placements = prototypes.map(() => []);
    const bounds = new T.Box3();
    for (let i = 0; i < count; i += 1, offset += 17) {
      position.set(data.getFloat32(offset, true), data.getFloat32(offset + 4, true),
        data.getFloat32(offset + 8, true));
      bounds.expandByPoint(position);
      transform.position.copy(position);
      transform.rotation.y = data.getFloat32(offset + 12, true);
      transform.updateMatrix();
      placements[data.getUint8(offset + 16)].push(...transform.matrix.elements);
    }
    const section = new T.Group();
    section.name = name;
    const near = new T.Group();
    const far = new T.Group();
    placements.forEach((matrices, i) => {
      if (!matrices.length) return;
      const attribute = new T.InstancedBufferAttribute(new Float32Array(matrices), 16);
      function instances(meshGeometry, material) {
        const mesh = new T.InstancedMesh(meshGeometry, material, attribute.count);
        mesh.instanceMatrix = attribute;
        mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        return mesh;
      }
      for (const part of prototypes[i].parts) near.add(instances(part.geometry, part.material));
      far.add(instances(geometry, materials[i]));
    });
    section.add(near, far);
    root.add(section);
    sections.push({ bounds, near, far });
  }
  if (offset !== data.byteLength) throw new Error('Seat data length does not match its layout');
  return (camera) => {
    for (const { bounds, near, far } of sections) {
      near.visible = bounds.distanceToPoint(camera.position) < 16;
      far.visible = !near.visible;
    }
  };
}

export async function loadStadium() {
  const [model, seats, metadata] = await Promise.all([
    readAsset('stadium.glb.gz'),
    readAsset('seats.bin.gz'),
    readAsset('stadium.json'),
  ]);
  const { scene: root } = await new GLTFLoader().parseAsync(model, '');
  if (seats.byteLength !== metadata.seatCount * 17) throw new Error('Incomplete seating data');
  const lamps = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    if (object.material.name === 'Floodlight elements') lamps.add(object.material);
  });
  const updateSeatDetail = addSeating(root, seats, metadata.seatGroups);
  return { root, lamps, updateSeatDetail, views: metadata.views };
}
