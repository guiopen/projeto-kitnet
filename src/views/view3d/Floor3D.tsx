import { useMemo } from 'react';
import type { DerivedStructure } from '../../core/types';
import { getSceneMaterials } from './materials';
import { cm, toWorldX, toWorldZ } from './coords';

interface Floor3DProps {
  structure: DerivedStructure;
}

export function Floor3D({ structure: s }: Floor3DProps) {
  const mats = useMemo(() => getSceneMaterials(s), [s]);
  const baseThickness = 16;

  return (
    <group>
      <mesh position={[0, -cm(baseThickness / 2 + 0.6), 0]} receiveShadow>
        <boxGeometry
          args={[cm(s.totalW + 46), cm(baseThickness), cm(s.totalH + 46)]}
        />
        <meshStandardMaterial color="#4a4640" roughness={0.96} />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={mats.floorMain}
      >
        <planeGeometry args={[cm(s.totalW), cm(s.totalH)]} />
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          toWorldX(s, s.bathW / 2),
          cm(0.18),
          toWorldZ(s, s.wallFridgeInternal / 2),
        ]}
        receiveShadow
        material={mats.floorBath}
      >
        <planeGeometry
          args={[cm(s.bathW), cm(s.wallFridgeInternal)]}
        />
      </mesh>

      <mesh
        position={[
          toWorldX(s, (s.bathDoorX1 + s.bathDoorX2) / 2),
          cm(0.45),
          toWorldZ(s, s.wallFridgeInternal),
        ]}
        receiveShadow
        material={mats.brushedSteel}
      >
        <boxGeometry
          args={[cm(s.bathDoorX2 - s.bathDoorX1), cm(0.9), cm(4.5)]}
        />
      </mesh>
    </group>
  );
}
