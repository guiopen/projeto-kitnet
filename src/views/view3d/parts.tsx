import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { DerivedStructure } from '../../core/types';
import { cm, toWorldX, toWorldY, toWorldZ } from './coords';

interface RBoxCMProps {
  structure: DerivedStructure;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  radius?: number;
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
  smoothness?: number;
}

export function RBoxCM({
  structure: s,
  x,
  y,
  z,
  w,
  h,
  d,
  radius = 1,
  material,
  castShadow = true,
  receiveShadow = true,
  smoothness = 3,
}: RBoxCMProps) {
  const safeRadius = Math.max(
    0.05,
    Math.min(radius, Math.min(w, h, d) * 0.45),
  );
  return (
    <RoundedBox
      args={[cm(w), cm(h), cm(d)]}
      radius={cm(safeRadius)}
      smoothness={smoothness}
      steps={1}
      position={[
        toWorldX(s, x + w / 2),
        toWorldY(y + h / 2),
        toWorldZ(s, z + d / 2),
      ]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <primitive object={material} attach="material" />
    </RoundedBox>
  );
}

interface CylCMProps {
  structure: DerivedStructure;
  cx: number;
  y: number;
  cz: number;
  rTop: number;
  rBot: number;
  h: number;
  material: THREE.Material;
  segs?: number;
  castShadow?: boolean;
  rotation?: [number, number, number];
}

export function CylCM({
  structure: s,
  cx,
  y,
  cz,
  rTop,
  rBot,
  h,
  material,
  segs = 24,
  castShadow = true,
  rotation,
}: CylCMProps) {
  return (
    <mesh
      position={[toWorldX(s, cx), toWorldY(y + h / 2), toWorldZ(s, cz)]}
      castShadow={castShadow}
      receiveShadow
      rotation={rotation}
    >
      <cylinderGeometry args={[cm(rTop), cm(rBot), cm(h), segs]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export interface TileAtlasSpec3D {
  cols: number;
  rows: number;
  tileW: number;
  tileH: number;
}

interface TiledPlaneProps {
  structure: DerivedStructure;
  at: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  tile: TileAtlasSpec3D;
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export function TiledPlane({
  structure: s,
  at,
  rotation = [0, 0, 0],
  width,
  height,
  tile,
  material,
  castShadow = false,
  receiveShadow = true,
}: TiledPlaneProps) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(cm(width), cm(height));
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const repeatU = width / (tile.cols * tile.tileW);
    const repeatV = height / (tile.rows * tile.tileH);
    for (let i = 0; i < uv.count; i += 1) {
      uv.setXY(i, uv.getX(i) * repeatU, uv.getY(i) * repeatV);
    }
    uv.needsUpdate = true;
    return geo;
  }, [width, height, tile.cols, tile.rows, tile.tileW, tile.tileH]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      position={[
        toWorldX(s, at[0]),
        toWorldY(at[1]),
        toWorldZ(s, at[2]),
      ]}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <primitive object={material} attach="material" />
    </mesh>
  );
}
