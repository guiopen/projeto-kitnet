import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { DerivedStructure } from '../../core/types';
import { cm } from './coords';

interface Floor3DProps {
  structure: DerivedStructure;
}

function createFloorTexture(s: DerivedStructure): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const scale = 2;
  canvas.width = Math.round(s.totalW * scale);
  canvas.height = Math.round(s.totalH * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível criar o contexto 2D da textura do piso.');
  }

  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#e7edf2';
  ctx.fillRect(0, 0, s.xBathEnd * scale, s.wallFridgeInternal * scale);

  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(
    0,
    0,
    s.xBathEnd * scale,
    Math.round(s.wallFridgeInternal * 0.4) * scale,
  );

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 2;

  for (let tx = s.xDivWall; tx <= s.totalW; tx += s.tileSize) {
    ctx.beginPath();
    ctx.moveTo(tx * scale, 0);
    ctx.lineTo(tx * scale, canvas.height);
    ctx.stroke();
  }
  for (let tx = s.xDivWall - s.tileSize; tx >= 0; tx -= s.tileSize) {
    ctx.beginPath();
    ctx.moveTo(tx * scale, 0);
    ctx.lineTo(tx * scale, canvas.height);
    ctx.stroke();
  }
  for (let ty = s.tileSize; ty < s.totalH; ty += s.tileSize) {
    ctx.beginPath();
    ctx.moveTo(0, ty * scale);
    ctx.lineTo(canvas.width, ty * scale);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function Floor3D({ structure: s }: Floor3DProps) {
  const texture = useMemo(() => createFloorTexture(s), [s]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <group>
      <mesh position={[0, -cm(8.5), 0]} receiveShadow>
        <boxGeometry
          args={[cm(s.totalW + 40), cm(16), cm(s.totalH + 40)]}
        />
        <meshStandardMaterial color="#1e293b" roughness={0.95} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[cm(s.totalW), cm(s.totalH)]} />
        <meshStandardMaterial map={texture} roughness={0.7} />
      </mesh>
    </group>
  );
}
