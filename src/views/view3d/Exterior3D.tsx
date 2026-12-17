import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { DerivedStructure } from '../../core/types';
import { getSceneMaterials, type SceneMaterials } from './materials';

interface Exterior3DProps {
  structure: DerivedStructure;
}

type Mats = SceneMaterials;
type Vec3 = [number, number, number];
type WindowVariant = 'louver' | 'glass' | 'half';

function makeRandom(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function EBox({
  mat,
  position,
  size,
  rotation,
  castShadow = false,
  receiveShadow = true,
}: {
  mat: THREE.Material;
  position: Vec3;
  size: Vec3;
  rotation?: Vec3;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <boxGeometry args={size} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

function GroundPlane({
  mat,
  position,
  size,
}: {
  mat: THREE.Material;
  position: Vec3;
  size: [number, number];
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={size} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

function FacadeWindow({
  mats,
  x,
  sill,
  zFace,
  width = 1.25,
  height = 1.5,
  variant,
}: {
  mats: Mats;
  x: number;
  sill: number;
  zFace: number;
  width?: number;
  height?: number;
  variant: WindowVariant;
}) {
  const border = 0.075;
  const depth = 0.1;
  const zc = zFace + depth / 2;
  const innerW = width - border * 2;
  const innerH = height - border * 2;
  const midY = sill + height / 2;
  const panelWidth = variant === 'half' ? innerW / 2 - 0.03 : innerW;
  const panelX = variant === 'half' ? x + innerW / 4 : x;

  return (
    <group>
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[x, sill + height - border / 2, zc]}
        size={[width, border, depth]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[x, sill + border / 2, zc]}
        size={[width, border, depth]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[x - width / 2 + border / 2, midY, zc]}
        size={[border, innerH, depth]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[x + width / 2 - border / 2, midY, zc]}
        size={[border, innerH, depth]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[x, midY, zc]}
        size={[0.045, innerH, depth]}
      />
      <EBox
        mat={mats.exteriorWindowGlass}
        position={[x, midY, zFace + 0.03]}
        size={[innerW + 0.04, innerH + 0.04, 0.02]}
      />
      {variant !== 'glass' ? (
        <EBox
          mat={mats.exteriorLouverPanel}
          position={[panelX, midY, zFace + 0.06]}
          size={[panelWidth, innerH, 0.04]}
        />
      ) : null}
      <EBox
        mat={mats.exteriorConcrete}
        position={[x, sill - 0.0275, zFace + 0.07]}
        size={[width + 0.14, 0.055, 0.14]}
      />
    </group>
  );
}

function ACUnit({
  mats,
  x,
  y,
  zFace,
}: {
  mats: Mats;
  x: number;
  y: number;
  zFace: number;
}) {
  const depth = 0.38;
  return (
    <group>
      <EBox
        mat={mats.exteriorACUnit}
        position={[x, y, zFace + depth / 2]}
        size={[0.82, 0.54, depth]}
      />
      <mesh
        position={[x, y, zFace + depth + 0.012]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.19, 0.19, 0.02, 20]} />
        <primitive object={mats.exteriorMetalDark} attach="material" />
      </mesh>
      <mesh
        position={[x, y, zFace + depth + 0.014]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.055, 0.055, 0.02, 14]} />
        <primitive object={mats.exteriorACUnit} attach="material" />
      </mesh>
      <EBox
        mat={mats.exteriorMetalDark}
        position={[x - 0.28, y - 0.325, zFace + 0.21]}
        size={[0.06, 0.05, 0.42]}
      />
      <EBox
        mat={mats.exteriorMetalDark}
        position={[x + 0.28, y - 0.325, zFace + 0.21]}
        size={[0.06, 0.05, 0.42]}
      />
    </group>
  );
}

function Balcony({
  mats,
  x,
  floorY,
  zFace,
  width = 1.95,
}: {
  mats: Mats;
  x: number;
  floorY: number;
  zFace: number;
  width?: number;
}) {
  const slabTop = floorY + 0.01;
  const railY = slabTop + 0.86;
  const railZ = zFace + 0.73;
  const slabZ = zFace + 0.38;
  const half = width / 2;
  const posts = [-half + 0.03, -half * 0.34, half * 0.34, half - 0.03];
  return (
    <group>
      <EBox
        mat={mats.exteriorConcrete}
        position={[x, floorY - 0.06, slabZ]}
        size={[width, 0.14, 0.76]}
      />
      <EBox
        mat={mats.exteriorMetalDark}
        position={[x, railY, railZ]}
        size={[width, 0.05, 0.05]}
      />
      <EBox
        mat={mats.exteriorMetalDark}
        position={[x - half + 0.025, railY, zFace + 0.36]}
        size={[0.05, 0.05, 0.7]}
      />
      <EBox
        mat={mats.exteriorMetalDark}
        position={[x + half - 0.025, railY, zFace + 0.36]}
        size={[0.05, 0.05, 0.7]}
      />
      {posts.map((dx, index) => (
        <EBox
          key={`post-${index}`}
          mat={mats.exteriorMetalDark}
          position={[x + dx, slabTop + 0.43, railZ]}
          size={[0.04, 0.86, 0.04]}
        />
      ))}
    </group>
  );
}

function NeighborBuilding({ mats }: { mats: Mats }) {
  const zFace = -10.7;
  const depth = 7.2;
  const x0 = -1.5;
  const x1 = 9.0;
  const width = x1 - x0;
  const cx = (x0 + x1) / 2;
  const height = 15.0;
  const columns = [0.1, 2.65, 5.2, 7.75];
  const floorBases = [3.2, 6.15, 9.1, 12.05];
  const variants: WindowVariant[][] = [
    ['louver', 'glass', 'half', 'louver'],
    ['glass', 'louver', 'louver', 'half'],
    ['louver', 'half', 'glass', 'louver'],
    ['louver', 'louver', 'glass', 'louver'],
  ];

  return (
    <group>
      <EBox
        mat={mats.exteriorFacadePeeling}
        position={[cx, height / 2, zFace - depth / 2]}
        size={[width, height, depth]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[cx, 0.275, zFace + 0.06]}
        size={[width, 0.55, 0.12]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[x0 + 0.16, 7.775, zFace + 0.04]}
        size={[0.32, 14.45, 0.08]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[x1 - 0.16, 7.775, zFace + 0.04]}
        size={[0.32, 14.45, 0.08]}
      />
      {floorBases.map((fb, index) => (
        <EBox
          key={`band-${index}`}
          mat={mats.exteriorWallCream}
          position={[cx, fb - 0.06, zFace + 0.045]}
          size={[width, 0.12, 0.09]}
        />
      ))}
      <EBox
        mat={mats.exteriorConcrete}
        position={[cx, height + 0.11, zFace + 0.02]}
        size={[width + 0.12, 0.22, 0.2]}
      />
      <mesh position={[cx + 1.8, height + 1.1, zFace - 2.0]}>
        <cylinderGeometry args={[0.85, 0.9, 1.8, 18]} />
        <primitive object={mats.exteriorBluePaint} attach="material" />
      </mesh>
      <mesh position={[cx + 1.8, height + 2.06, zFace - 2.0]}>
        <cylinderGeometry args={[0.35, 0.9, 0.22, 18]} />
        <primitive object={mats.exteriorACUnit} attach="material" />
      </mesh>

      {[1.375, 6.475].map((px, index) => (
        <group key={`patch-col-${index}`}>
          <EBox
            mat={mats.exteriorWallCream}
            position={[px, 6.32, zFace + 0.01]}
            size={[1.05, 1.15, 0.02]}
          />
          <EBox
            mat={mats.exteriorWallCream}
            position={[px, 9.28, zFace + 0.01]}
            size={[1.05, 1.15, 0.02]}
          />
          <EBox
            mat={mats.exteriorWallCream}
            position={[px, 12.2, zFace + 0.01]}
            size={[1.05, 1.1, 0.02]}
          />
        </group>
      ))}
      <EBox
        mat={mats.exteriorWallCream}
        position={[3.925, 6.32, zFace + 0.01]}
        size={[1.05, 1.15, 0.02]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[3.925, 12.2, zFace + 0.01]}
        size={[1.05, 1.1, 0.02]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[2.1, 2.1, zFace + 0.01]}
        size={[1.1, 1.6, 0.02]}
      />

      {floorBases.map((fb, row) =>
        columns.map((colX, col) => (
          <FacadeWindow
            key={`win-${row}-${col}`}
            mats={mats}
            x={colX}
            sill={fb + 0.9}
            zFace={zFace}
            variant={variants[row][col]}
          />
        )),
      )}

      <EBox
        mat={mats.exteriorMetalDark}
        position={[0.35, 1.675, zFace + 0.03]}
        size={[1.04, 2.25, 0.04]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[0.35, 2.84, zFace + 0.05]}
        size={[1.3, 0.08, 0.1]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[-0.26, 1.68, zFace + 0.05]}
        size={[0.08, 2.3, 0.1]}
      />
      <EBox
        mat={mats.exteriorTrimWhite}
        position={[0.96, 1.68, zFace + 0.05]}
        size={[0.08, 2.3, 0.1]}
      />
      <EBox
        mat={mats.chrome}
        position={[0.8, 1.55, zFace + 0.065]}
        size={[0.05, 0.16, 0.03]}
      />
      <EBox
        mat={mats.exteriorACUnit}
        position={[1.15, 1.55, zFace + 0.035]}
        size={[0.16, 0.24, 0.06]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[0.35, 0.07, zFace + 0.3]}
        size={[1.5, 0.18, 0.6]}
      />

      <EBox
        mat={mats.exteriorMetalDark}
        position={[4.75, 1.42, zFace + 0.035]}
        size={[2.62, 2.2, 0.05]}
      />
      {Array.from({ length: 9 }, (_, index) => (
        <EBox
          key={`gate-ridge-${index}`}
          mat={mats.exteriorMetalDark}
          position={[4.75, 0.5 + index * 0.23, zFace + 0.07]}
          size={[2.45, 0.045, 0.02]}
        />
      ))}
      <EBox
        mat={mats.exteriorConcrete}
        position={[3.33, 1.25, zFace + 0.06]}
        size={[0.12, 2.5, 0.12]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[6.17, 1.25, zFace + 0.06]}
        size={[0.12, 2.5, 0.12]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[4.75, 2.62, zFace + 0.06]}
        size={[3.08, 0.14, 0.12]}
      />

      <FacadeWindow
        mats={mats}
        x={7.75}
        sill={1.15}
        zFace={zFace}
        height={1.45}
        variant="louver"
      />

      <ACUnit mats={mats} x={2.65} y={3.7} zFace={zFace} />
      <ACUnit mats={mats} x={7.75} y={3.7} zFace={zFace} />
      <ACUnit mats={mats} x={0.1} y={6.65} zFace={zFace} />
      <ACUnit mats={mats} x={7.75} y={9.6} zFace={zFace} />
      <ACUnit mats={mats} x={2.65} y={12.55} zFace={zFace} />

      <Balcony mats={mats} x={5.2} floorY={floorBases[1]} zFace={zFace} />
      <Balcony mats={mats} x={5.2} floorY={floorBases[2]} zFace={zFace} />
    </group>
  );
}

function BackBuilding({ mats }: { mats: Mats }) {
  const zFace = -14.6;
  const depth = 6.0;
  const x0 = -14.8;
  const x1 = -6.2;
  const width = x1 - x0;
  const cx = (x0 + x1) / 2;
  const height = 12.4;
  const columns = [-13.0, -10.5, -8.0];
  const floors = [3.1, 5.95, 8.8];
  const variants: WindowVariant[][] = [
    ['louver', 'glass', 'louver'],
    ['glass', 'louver', 'louver'],
    ['louver', 'louver', 'glass'],
  ];
  return (
    <group>
      <EBox
        mat={mats.exteriorWallCream}
        position={[cx, height / 2, zFace - depth / 2]}
        size={[width, height, depth]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[cx, 0.25, zFace + 0.06]}
        size={[width, 0.5, 0.12]}
      />
      {floors.map((fb, index) => (
        <EBox
          key={`back-band-${index}`}
          mat={mats.exteriorWallCream}
          position={[cx, fb - 0.06, zFace + 0.045]}
          size={[width, 0.12, 0.09]}
        />
      ))}
      <EBox
        mat={mats.exteriorConcrete}
        position={[cx, height + 0.1, zFace + 0.02]}
        size={[width + 0.1, 0.2, 0.18]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[x0 + 0.15, height / 2 + 0.25, zFace + 0.04]}
        size={[0.3, height - 0.5, 0.08]}
      />
      <EBox
        mat={mats.exteriorWallCream}
        position={[x1 - 0.15, height / 2 + 0.25, zFace + 0.04]}
        size={[0.3, height - 0.5, 0.08]}
      />
      {floors.map((fb, row) =>
        columns.map((colX, col) => (
          <FacadeWindow
            key={`back-win-${row}-${col}`}
            mats={mats}
            x={colX}
            sill={fb + 0.8}
            zFace={zFace}
            width={1.15}
            height={1.4}
            variant={variants[row][col]}
          />
        )),
      )}
      {columns.map((colX, col) => (
        <FacadeWindow
          key={`back-ground-${col}`}
          mats={mats}
          x={colX}
          sill={1.15}
          zFace={zFace}
          width={1.15}
          height={1.4}
          variant={col === 1 ? 'glass' : 'louver'}
        />
      ))}
    </group>
  );
}

function SouthHouse({ mats }: { mats: Mats }) {
  return (
    <group>
      <EBox
        mat={mats.exteriorWallCream}
        position={[2, 2.4, 8.2]}
        size={[8, 4.8, 6]}
      />
      <mesh position={[2, 5.5, 6.75]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[8.6, 0.16, 3.5]} />
        <primitive object={mats.exteriorRoofTile} attach="material" />
      </mesh>
      <mesh position={[2, 5.5, 9.65]} rotation={[-0.42, 0, 0]}>
        <boxGeometry args={[8.6, 0.16, 3.5]} />
        <primitive object={mats.exteriorRoofTile} attach="material" />
      </mesh>
    </group>
  );
}

function createFrondGeometry(
  length: number,
  width: number,
  droop: number,
): THREE.BufferGeometry {
  const segments = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const x = length * t;
    const y =
      length *
      (0.16 * Math.sin(Math.PI * Math.min(1, t * 1.1)) - droop * t * t);
    const w =
      width *
      (0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.03)));
    const half = w / 2;
    positions.push(x, y, -half, x, y, half);
    uvs.push(t, 0, t, 1);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Palm({
  mats,
  position,
  height,
  frondLength,
  frondWidth,
  greenCount,
  dryCount,
  seed,
}: {
  mats: Mats;
  position: [number, number];
  height: number;
  frondLength: number;
  frondWidth: number;
  greenCount: number;
  dryCount: number;
  seed: number;
}) {
  const greenGeometry = useMemo(
    () => createFrondGeometry(frondLength, frondWidth, 0.46),
    [frondLength, frondWidth],
  );
  const dryGeometry = useMemo(
    () => createFrondGeometry(frondLength * 0.95, frondWidth * 0.9, 0.72),
    [frondLength, frondWidth],
  );
  const fronds = useMemo(() => {
    const random = makeRandom(seed);
    const list: Array<{
      dry: boolean;
      yaw: number;
      tilt: number;
      scale: number;
    }> = [];
    for (let i = 0; i < greenCount; i += 1) {
      const yaw =
        (i / greenCount) * Math.PI * 2 + (random() - 0.5) * 0.45;
      const tilt = 0.12 + random() * 0.45 - (i % 3 === 0 ? 0.35 : 0);
      list.push({ dry: false, yaw, tilt, scale: 0.78 + random() * 0.32 });
    }
    for (let i = 0; i < dryCount; i += 1) {
      const yaw =
        (i / Math.max(1, dryCount)) * Math.PI * 2 +
        0.4 +
        (random() - 0.5) * 0.6;
      list.push({
        dry: true,
        yaw,
        tilt: -0.55 - random() * 0.4,
        scale: 0.8 + random() * 0.25,
      });
    }
    return list;
  }, [greenCount, dryCount, seed]);
  const trunkRadius = 0.1 + height * 0.008;

  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[trunkRadius * 0.68, trunkRadius, height, 10, 1]}
        />
        <primitive object={mats.exteriorPalmBark} attach="material" />
      </mesh>
      <mesh position={[0, height, 0]}>
        <cylinderGeometry
          args={[trunkRadius * 0.9, trunkRadius * 1.5, 0.35, 10]}
        />
        <primitive object={mats.exteriorPalmBark} attach="material" />
      </mesh>
      {fronds.map((frond, index) => (
        <group
          key={`frond-${index}`}
          position={[0, height - 0.04, 0]}
          rotation={[0, frond.yaw, 0]}
        >
          <mesh
            geometry={frond.dry ? dryGeometry : greenGeometry}
            rotation={[0, 0, frond.tilt]}
            scale={frond.scale}
          >
            <primitive
              object={
                frond.dry ? mats.exteriorPalmFrondDry : mats.exteriorPalmFrond
              }
              attach="material"
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const TREE_BLOB_GEO = new THREE.IcosahedronGeometry(1, 1);
const TREE_CARD_GEO = new THREE.PlaneGeometry(1, 1);
const TREE_CYL_GEO = new THREE.CylinderGeometry(0.6, 1, 1, 7);

function transformedGeometry(
  base: THREE.BufferGeometry,
  position: Vec3,
  rotation: Vec3,
  scale: Vec3,
): THREE.BufferGeometry {
  const geometry = base.clone();
  const matrix = new THREE.Matrix4().compose(
    new THREE.Vector3(position[0], position[1], position[2]),
    new THREE.Quaternion().setFromEuler(
      new THREE.Euler(rotation[0], rotation[1], rotation[2]),
    ),
    new THREE.Vector3(scale[0], scale[1], scale[2]),
  );
  geometry.applyMatrix4(matrix);
  return geometry;
}

function mergeAndDispose(
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry | null {
  if (!geometries.length) return null;
  const merged = mergeGeometries(geometries, false);
  for (const geometry of geometries) geometry.dispose();
  return merged;
}

interface TreeProps {
  mats: Mats;
  position: [number, number];
  canopyCenterY: number;
  canopyRadius: number;
  seed: number;
  blobs?: number;
  cards?: number;
  cardScale?: number;
  brightBias?: number;
}

function Tree({
  mats,
  position,
  canopyCenterY,
  canopyRadius,
  seed,
  blobs = 24,
  cards = 20,
  cardScale = 1,
  brightBias = 0,
}: TreeProps) {
  const data = useMemo(() => {
    const random = makeRandom(seed);
    const trunkTop = Math.max(1.0, canopyCenterY - canopyRadius * 0.15);
    const trunkR = 0.06 + canopyRadius * 0.038;
    const groups: Record<'bright' | 'mid' | 'dark', THREE.BufferGeometry[]> = {
      bright: [],
      mid: [],
      dark: [],
    };
    for (let i = 0; i < blobs; i += 1) {
      const angle = i * 2.399963 + (random() - 0.5) * 0.9;
      const elev = (random() - 0.42) * 1.5;
      const shell = 0.22 + random() * 0.68;
      const horizontal = Math.cos(elev) * canopyRadius * shell * 0.5;
      const px = Math.cos(angle) * horizontal;
      const pz = Math.sin(angle) * horizontal;
      const pyRaw =
        canopyCenterY +
        Math.sin(elev) * canopyRadius * 0.45 * shell +
        (random() - 0.4) * canopyRadius * 0.16;
      const size = canopyRadius * (0.18 + random() * 0.15);
      const py = Math.max(pyRaw, size * 0.85);
      const scale: Vec3 = [
        size * (0.9 + random() * 0.5),
        size * (0.72 + random() * 0.45),
        size * (0.9 + random() * 0.5),
      ];
      const rotation: Vec3 = [
        random() * Math.PI,
        random() * Math.PI,
        random() * Math.PI,
      ];
      const heightFactor =
        (py - (canopyCenterY - canopyRadius)) / (2 * canopyRadius);
      const roll = random() + brightBias + (heightFactor - 0.5) * 0.4;
      const kind: 'bright' | 'mid' | 'dark' =
        roll > 0.66 ? 'bright' : roll > 0.36 ? 'mid' : 'dark';
      groups[kind].push(
        transformedGeometry(
          TREE_BLOB_GEO,
          [px, py, pz],
          rotation,
          scale,
        ),
      );
    }
    const leafGeometries = {
      bright: mergeAndDispose(groups.bright),
      mid: mergeAndDispose(groups.mid),
      dark: mergeAndDispose(groups.dark),
    };

    const cardGeometries: THREE.BufferGeometry[] = [];
    for (let i = 0; i < cards; i += 1) {
      const angle = random() * Math.PI * 2;
      const elev = (random() - 0.35) * 1.3;
      const shell = canopyRadius * (0.36 + random() * 0.34);
      const px = Math.cos(angle) * Math.cos(elev) * shell;
      const pz = Math.sin(angle) * Math.cos(elev) * shell;
      const py = Math.max(
        canopyCenterY + Math.sin(elev) * shell,
        canopyRadius * 0.18,
      );
      const size = canopyRadius * (0.42 + random() * 0.26) * cardScale;
      const rotation: Vec3 = [
        random() * Math.PI,
        random() * Math.PI,
        random() * Math.PI,
      ];
      cardGeometries.push(
        transformedGeometry(
          TREE_CARD_GEO,
          [px, py, pz],
          rotation,
          [size, size, 1],
        ),
      );
    }
    const cardsGeometry = mergeAndDispose(cardGeometries);

    const woodGeometries: THREE.BufferGeometry[] = [];
    woodGeometries.push(
      transformedGeometry(
        TREE_CYL_GEO,
        [0, trunkTop / 2, 0],
        [0, 0, 0],
        [trunkR, trunkTop, trunkR],
      ),
    );
    for (let i = 0; i < 4; i += 1) {
      const angle = (i / 4) * Math.PI * 2 + random() * 0.8;
      const startY = trunkTop * 0.68;
      const start = new THREE.Vector3(0, startY, 0);
      const endV = new THREE.Vector3(
        Math.cos(angle) * canopyRadius * 0.5,
        canopyCenterY + (random() - 0.2) * canopyRadius * 0.25,
        Math.sin(angle) * canopyRadius * 0.5,
      );
      const dir = endV.clone().sub(start);
      const length = dir.length();
      const mid = start.clone().add(endV).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.normalize(),
      );
      const euler = new THREE.Euler().setFromQuaternion(quat);
      const radius = trunkR * (0.42 + random() * 0.16);
      woodGeometries.push(
        transformedGeometry(
          TREE_CYL_GEO,
          [mid.x, mid.y, mid.z],
          [euler.x, euler.y, euler.z],
          [radius, length, radius],
        ),
      );
    }
    const woodGeometry = mergeAndDispose(woodGeometries);
    return { leafGeometries, cardsGeometry, woodGeometry };
  }, [blobs, brightBias, canopyCenterY, canopyRadius, cardScale, cards, seed]);

  const leafMaterial = (kind: 'bright' | 'mid' | 'dark') =>
    kind === 'bright'
      ? mats.exteriorLeafBright
      : kind === 'mid'
        ? mats.exteriorLeafMid
        : mats.exteriorLeafDark;

  return (
    <group position={[position[0], 0, position[1]]}>
      {data.woodGeometry ? (
        <mesh geometry={data.woodGeometry} receiveShadow>
          <primitive object={mats.exteriorBark} attach="material" />
        </mesh>
      ) : null}
      {(['bright', 'mid', 'dark'] as const).map((kind) => {
        const geometry = data.leafGeometries[kind];
        if (!geometry) return null;
        return (
          <mesh key={`leaf-${kind}`} geometry={geometry}>
            <primitive object={leafMaterial(kind)} attach="material" />
          </mesh>
        );
      })}
      {data.cardsGeometry ? (
        <mesh geometry={data.cardsGeometry}>
          <primitive object={mats.exteriorLeafCard} attach="material" />
        </mesh>
      ) : null}
    </group>
  );
}

function Shrub({
  mats,
  position,
  radius,
  seed,
}: {
  mats: Mats;
  position: [number, number];
  radius: number;
  seed: number;
}) {
  const data = useMemo(() => {
    const random = makeRandom(seed);
    const blobs = Array.from({ length: 4 }, (_, i) => {
      const angle = (i / 4) * Math.PI * 2 + random();
      const dist = radius * (0.15 + random() * 0.3);
      const size = radius * (0.35 + random() * 0.2);
      const scale: Vec3 = [
        size * (0.9 + random() * 0.35),
        size * (0.75 + random() * 0.35),
        size * (0.9 + random() * 0.35),
      ];
      const rotation: Vec3 = [
        random() * Math.PI,
        random() * Math.PI,
        random() * Math.PI,
      ];
      const kind: 'bright' | 'mid' | 'dark' =
        i === 0 && random() > 0.35
          ? 'bright'
          : random() > 0.5
            ? 'mid'
            : 'dark';
      return {
        position: [
          Math.cos(angle) * dist,
          Math.max(size * 0.8, radius * (0.38 + random() * 0.28)),
          Math.sin(angle) * dist,
        ] as Vec3,
        scale,
        rotation,
        kind,
      };
    });
    const cards = Array.from({ length: 3 }, () => {
      const angle = random() * Math.PI * 2;
      const dist = radius * (0.25 + random() * 0.25);
      const rotation: Vec3 = [
        random() * Math.PI,
        random() * Math.PI,
        random() * Math.PI,
      ];
      return {
        position: [
          Math.cos(angle) * dist,
          radius * (0.45 + random() * 0.25),
          Math.sin(angle) * dist,
        ] as Vec3,
        size: radius * (0.65 + random() * 0.25),
        rotation,
      };
    });
    return { blobs, cards };
  }, [radius, seed]);
  const leafMaterial = (kind: 'bright' | 'mid' | 'dark') =>
    kind === 'bright'
      ? mats.exteriorLeafBright
      : kind === 'mid'
        ? mats.exteriorLeafMid
        : mats.exteriorLeafDark;
  return (
    <group position={[position[0], 0, position[1]]}>
      {data.blobs.map((blob, index) => (
        <mesh
          key={`shrub-${index}`}
          position={blob.position}
          rotation={blob.rotation}
          scale={blob.scale}
        >
          <icosahedronGeometry args={[1, 1]} />
          <primitive object={leafMaterial(blob.kind)} attach="material" />
        </mesh>
      ))}
      {data.cards.map((card, index) => (
        <mesh
          key={`shrub-card-${index}`}
          position={card.position}
          rotation={card.rotation}
          scale={[card.size, card.size, 1]}
        >
          <planeGeometry args={[1, 1]} />
          <primitive object={mats.exteriorLeafCard} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function createCarBodyGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-2.05, 0.32);
  shape.lineTo(2.02, 0.32);
  shape.lineTo(2.08, 0.5);
  shape.lineTo(2.05, 0.72);
  shape.lineTo(1.02, 0.85);
  shape.lineTo(0.47, 1.33);
  shape.lineTo(-0.58, 1.37);
  shape.lineTo(-1.35, 0.9);
  shape.lineTo(-2.02, 0.82);
  shape.lineTo(-2.08, 0.52);
  shape.closePath();
  const depth = 1.66;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 2,
    steps: 1,
    curveSegments: 4,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function quadGeometry(a: Vec3, b: Vec3, c: Vec3, d: Vec3): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3),
  );
  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  return geometry;
}

function polygonGeometry(points: Array<[number, number]>): THREE.BufferGeometry {
  const shape = new THREE.Shape(
    points.map(([px, py]) => new THREE.Vector2(px, py)),
  );
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.computeVertexNormals();
  return geometry;
}

function RedCar({
  mats,
  position,
}: {
  mats: Mats;
  position: [number, number];
}) {
  const geometry = useMemo(() => {
    const body = createCarBodyGeometry();
    const frontSide = polygonGeometry([
      [-0.22, 0.94],
      [-0.2, 1.24],
      [0.14, 1.24],
      [0.54, 0.94],
    ]);
    const rearSide = polygonGeometry([
      [-1.06, 0.94],
      [-0.82, 1.17],
      [-0.32, 1.24],
      [-0.3, 0.94],
    ]);
    const windshield = quadGeometry(
      [1.008, 0.869, -0.66],
      [1.008, 0.869, 0.66],
      [0.478, 1.329, 0.58],
      [0.478, 1.329, -0.58],
    );
    const rearGlass = quadGeometry(
      [-1.356, 0.91, -0.64],
      [-1.356, 0.91, 0.64],
      [-0.586, 1.38, 0.55],
      [-0.586, 1.38, -0.55],
    );
    return { body, frontSide, rearSide, windshield, rearGlass };
  }, []);

  const wheels: Array<[number, number]> = [
    [1.3, 0.8],
    [1.3, -0.8],
    [-1.3, 0.8],
    [-1.3, -0.8],
  ];
  const doorSeams = [
    { x: -0.15, c: 1 },
    { x: 0.62, c: 1 },
    { x: -0.15, c: -1 },
    { x: 0.62, c: -1 },
  ];
  const handles = [
    { x: 0.18, z: 0.895 },
    { x: -0.55, z: 0.895 },
    { x: 0.18, z: -0.895 },
    { x: -0.55, z: -0.895 },
  ];
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh geometry={geometry.body} castShadow receiveShadow>
        <primitive object={mats.exteriorRedCar} attach="material" />
      </mesh>
      <mesh geometry={geometry.windshield}>
        <primitive object={mats.exteriorCarGlass} attach="material" />
      </mesh>
      <mesh geometry={geometry.rearGlass}>
        <primitive object={mats.exteriorCarGlass} attach="material" />
      </mesh>
      {[-0.875, 0.875].map((z) => (
        <group key={`side-glass-${z}`}>
          <mesh geometry={geometry.frontSide} position={[0, 0, z]}>
            <primitive object={mats.exteriorCarGlass} attach="material" />
          </mesh>
          <mesh geometry={geometry.rearSide} position={[0, 0, z]}>
            <primitive object={mats.exteriorCarGlass} attach="material" />
          </mesh>
        </group>
      ))}
      <EBox
        mat={mats.exteriorCarTrim}
        position={[2.06, 0.47, 0]}
        size={[0.1, 0.22, 1.66]}
      />
      <EBox
        mat={mats.exteriorCarTrim}
        position={[-2.06, 0.47, 0]}
        size={[0.1, 0.22, 1.66]}
      />
      <EBox
        mat={mats.exteriorRedCar}
        position={[0.55, 1.0, 0.91]}
        size={[0.16, 0.09, 0.1]}
      />
      <EBox
        mat={mats.exteriorRedCar}
        position={[0.55, 1.0, -0.91]}
        size={[0.16, 0.09, 0.1]}
      />
      {wheels.map(([wx, wz], index) => (
        <group key={`wheel-${index}`}>
          <mesh position={[wx, 0.31, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.2, 20]} />
            <primitive object={mats.exteriorTire} attach="material" />
          </mesh>
          <mesh position={[wx, 0.31, wz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.22, 14]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
        </group>
      ))}
      <EBox
        mat={mats.exteriorACUnit}
        position={[2.06, 0.67, 0.55]}
        size={[0.05, 0.12, 0.36]}
      />
      <EBox
        mat={mats.exteriorACUnit}
        position={[2.06, 0.67, -0.55]}
        size={[0.05, 0.12, 0.36]}
      />
      <EBox
        mat={mats.exteriorCarTrim}
        position={[2.065, 0.67, 0]}
        size={[0.045, 0.1, 0.62]}
      />
      <EBox
        mat={mats.exteriorRedCar}
        position={[-2.06, 0.72, 0.55]}
        size={[0.05, 0.12, 0.36]}
      />
      <EBox
        mat={mats.exteriorRedCar}
        position={[-2.06, 0.72, -0.55]}
        size={[0.05, 0.12, 0.36]}
      />
      <EBox
        mat={mats.exteriorACUnit}
        position={[2.1175, 0.44, 0]}
        size={[0.015, 0.12, 0.38]}
      />
      <EBox
        mat={mats.exteriorACUnit}
        position={[-2.1175, 0.44, 0]}
        size={[0.015, 0.12, 0.38]}
      />
      {doorSeams.map((seam, index) => (
        <EBox
          key={`seam-${index}`}
          mat={mats.exteriorCarTrim}
          position={[seam.x, 0.66, seam.c * 0.878]}
          size={[0.012, 0.42, 0.006]}
        />
      ))}
      {handles.map((handle, index) => (
        <EBox
          key={`handle-${index}`}
          mat={mats.exteriorCarTrim}
          position={[handle.x, 0.84, handle.z]}
          size={[0.15, 0.035, 0.03]}
        />
      ))}
    </group>
  );
}

export function Exterior3D({ structure: s }: Exterior3DProps) {
  const mats = useMemo(() => getSceneMaterials(s), [s]);

  const wallZ = -10.0;
  const wallX = 13.0;
  const wallZEnd = 3.2;
  const mainStripes = Array.from({ length: 20 }, (_, i) => 0.31 + i * 0.62);
  const returnStripes = Array.from(
    { length: 20 },
    (_, i) => wallZ + 0.31 + i * 0.62,
  );

  const northTrees: Array<{
    x: number;
    z: number;
    y: number;
    r: number;
    seed: number;
    bias?: number;
  }> = [
    { x: 2.0, z: -12.4, y: 6.2, r: 2.9, seed: 201 },
    { x: 3.8, z: -12.5, y: 6.5, r: 3.1, seed: 202 },
    { x: 6.3, z: -12.3, y: 6.3, r: 2.9, seed: 203 },
    { x: 8.9, z: -12.4, y: 6.6, r: 3.2, seed: 204 },
    { x: 11.3, z: -12.4, y: 6.4, r: 3.0, seed: 205 },
    { x: 2.3, z: -14.7, y: 7.4, r: 3.5, seed: 206 },
    { x: 5.0, z: -14.8, y: 7.7, r: 3.7, seed: 207 },
    { x: 8.0, z: -14.6, y: 7.5, r: 3.5, seed: 208 },
    { x: 10.8, z: -14.7, y: 7.8, r: 3.6, seed: 209 },
    { x: 13.0, z: -13.8, y: 7.2, r: 3.3, seed: 210 },
    { x: 2.6, z: -13.6, y: 6.9, r: 2.9, seed: 211 },
    { x: 12.5, z: -12.2, y: 6.5, r: 3.0, seed: 212 },
    { x: 4.2, z: -16.9, y: 8.3, r: 3.8, seed: 213 },
    { x: 9.2, z: -17.0, y: 8.4, r: 3.8, seed: 214 },
  ];

  const eastTrees: Array<{
    x: number;
    z: number;
    y: number;
    r: number;
    seed: number;
    bias?: number;
  }> = [
    { x: 15.7, z: -8.6, y: 6.6, r: 3.1, seed: 101 },
    { x: 15.6, z: -5.8, y: 6.2, r: 2.9, seed: 102 },
    { x: 15.6, z: -3.0, y: 6.4, r: 3.0, seed: 103 },
    { x: 15.5, z: -0.3, y: 6.2, r: 2.9, seed: 104 },
    { x: 15.5, z: 2.4, y: 6.3, r: 3.0, seed: 105 },
    { x: 15.7, z: 4.4, y: 6.6, r: 3.1, seed: 106 },
    { x: 17.8, z: -7.2, y: 7.4, r: 3.5, seed: 107 },
    { x: 17.7, z: -4.2, y: 7.2, r: 3.4, seed: 108 },
    { x: 17.8, z: -1.0, y: 7.4, r: 3.5, seed: 109 },
    { x: 17.6, z: 2.0, y: 7.2, r: 3.4, seed: 110 },
    { x: 17.8, z: 4.8, y: 7.5, r: 3.5, seed: 111 },
    { x: 20.5, z: -6.0, y: 8.2, r: 3.8, seed: 112 },
    { x: 20.6, z: -2.2, y: 8.4, r: 3.9, seed: 113 },
    { x: 20.5, z: 1.6, y: 8.2, r: 3.8, seed: 114 },
    { x: 20.4, z: 4.8, y: 8.3, r: 3.8, seed: 115 },
    { x: 16.2, z: -9.8, y: 7.0, r: 3.2, seed: 116 },
  ];

  const backgroundTrees: Array<{
    x: number;
    z: number;
    y: number;
    r: number;
    seed: number;
  }> = [
    { x: -7.0, z: 5.0, y: 3.4, r: 2.4, seed: 301 },
    { x: -10.5, z: 1.5, y: 3.8, r: 2.6, seed: 302 },
    { x: 9.2, z: 6.4, y: 3.2, r: 2.5, seed: 303 },
  ];

  const shrubs: Array<{
    x: number;
    z: number;
    r: number;
    seed: number;
  }> = [
    { x: 5.95, z: -1.9, r: 0.65, seed: 401 },
    { x: 6.0, z: 1.9, r: 0.7, seed: 402 },
    { x: 5.8, z: 0.6, r: 0.55, seed: 403 },
    { x: -2.7, z: -3.0, r: 0.85, seed: 404 },
    { x: -4.9, z: -3.4, r: 0.75, seed: 405 },
    { x: -6.5, z: -5.15, r: 0.6, seed: 406 },
    { x: -8.8, z: -5.15, r: 0.6, seed: 407 },
    { x: -11.2, z: -5.15, r: 0.6, seed: 408 },
    { x: -3.6, z: -4.2, r: 0.55, seed: 409 },
    { x: 1.05, z: -2.3, r: 0.5, seed: 410 },
    { x: 2.0, z: -2.15, r: 0.4, seed: 411 },
    { x: 0.8, z: -10.15, r: 0.38, seed: 412 },
    { x: 1.6, z: -10.2, r: 0.32, seed: 413 },
    { x: 7.4, z: -10.15, r: 0.4, seed: 414 },
    { x: 2.8, z: -10.2, r: 0.35, seed: 415 },
  ];

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[48, 32, 16]} />
        <primitive object={mats.exteriorSky} attach="material" />
      </mesh>
      <mesh
        position={[0, -0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[46, 56]} />
        <primitive object={mats.exteriorGround} attach="material" />
      </mesh>

      <GroundPlane
        mat={mats.exteriorGravel}
        position={[0.75, -0.018, -5.825]}
        size={[25.5, 8.75]}
      />
      <GroundPlane
        mat={mats.exteriorAsphalt}
        position={[-5.5, -0.012, -8.0]}
        size={[12.0, 3.2]}
      />
      <GroundPlane
        mat={mats.exteriorSidewalk}
        position={[-5.5, -0.006, -10.15]}
        size={[12.0, 1.1]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[-5.5, 0.03, -9.56]}
        size={[12.0, 0.12, 0.14]}
      />
      <mesh position={[-3.0, -0.006, -8.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.34, 0.34, 0.02, 20]} />
        <primitive object={mats.exteriorMetalDark} attach="material" />
      </mesh>

      <EBox
        mat={mats.exteriorWallWhite}
        position={[wallX / 2, 0.925, wallZ]}
        size={[wallX, 1.85, 0.18]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[wallX / 2, 1.895, wallZ]}
        size={[wallX + 0.24, 0.09, 0.28]}
      />
      {mainStripes.map((x, index) => (
        <EBox
          key={`main-stripe-${index}`}
          mat={mats.exteriorBluePaint}
          position={[x, 0.93, wallZ + 0.105]}
          size={[0.22, 1.58, 0.02]}
        />
      ))}
      <EBox
        mat={mats.exteriorWallWhite}
        position={[
          wallX,
          0.925,
          (wallZ + wallZEnd) / 2,
        ]}
        size={[0.18, 1.85, wallZEnd - wallZ]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[
          wallX,
          1.895,
          (wallZ + wallZEnd) / 2,
        ]}
        size={[0.28, 0.09, wallZEnd - wallZ + 0.24]}
      />
      {returnStripes.map((z, index) => (
        <EBox
          key={`return-stripe-${index}`}
          mat={mats.exteriorBluePaint}
          position={[wallX - 0.105, 0.93, z]}
          size={[0.02, 1.58, 0.22]}
        />
      ))}

      <EBox
        mat={mats.exteriorConcrete}
        position={[-3.2, 0.07, -3.3]}
        size={[1.9, 0.16, 0.46]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[-2.45, 0.07, -4.0]}
        size={[0.46, 0.16, 1.65]}
      />
      <EBox
        mat={mats.exteriorConcrete}
        position={[-4.35, 0.055, -4.55]}
        size={[1.0, 0.14, 0.4]}
      />

      <group position={[-9.5, 0, 0]}>
        <NeighborBuilding mats={mats} />
      </group>
      <group position={[-9, 0, 0]}>
        <BackBuilding mats={mats} />
      </group>
      <SouthHouse mats={mats} />
      <RedCar mats={mats} position={[-4.2, -8.1]} />

      <GroundPlane
        mat={mats.soil}
        position={[1.55, -0.015, -2.65]}
        size={[1.0, 1.0]}
      />
      <GroundPlane
        mat={mats.soil}
        position={[2.45, -0.015, -3.3]}
        size={[0.9, 0.9]}
      />
      <Palm
        mats={mats}
        position={[1.55, -2.65]}
        height={8.4}
        frondLength={2.8}
        frondWidth={0.72}
        greenCount={15}
        dryCount={2}
        seed={71}
      />
      <Palm
        mats={mats}
        position={[2.45, -3.3]}
        height={3.7}
        frondLength={1.6}
        frondWidth={0.5}
        greenCount={6}
        dryCount={7}
        seed={72}
      />

      {northTrees.map((tree) => (
        <Tree
          key={`north-tree-${tree.seed}`}
          mats={mats}
          position={[tree.x, tree.z]}
          canopyCenterY={tree.y}
          canopyRadius={tree.r}
          seed={tree.seed}
          brightBias={tree.bias ?? 0}
        />
      ))}
      {eastTrees.map((tree) => (
        <Tree
          key={`east-tree-${tree.seed}`}
          mats={mats}
          position={[tree.x, tree.z]}
          canopyCenterY={tree.y}
          canopyRadius={tree.r}
          seed={tree.seed}
          brightBias={tree.bias ?? 0}
        />
      ))}
      {backgroundTrees.map((tree) => (
        <Tree
          key={`bg-tree-${tree.seed}`}
          mats={mats}
          position={[tree.x, tree.z]}
          canopyCenterY={tree.y}
          canopyRadius={tree.r}
          seed={tree.seed}
        />
      ))}
      {shrubs.map((shrub) => (
        <Shrub
          key={`shrub-${shrub.seed}`}
          mats={mats}
          position={[shrub.x, shrub.z]}
          radius={shrub.r}
          seed={shrub.seed}
        />
      ))}
    </group>
  );
}
