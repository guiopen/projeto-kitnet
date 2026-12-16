import { useEffect, useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import type { DerivedStructure } from '../../core/types';
import { cm, toWorldX, toWorldY, toWorldZ } from './coords';

interface Walls3DProps {
  structure: DerivedStructure;
  wallHeightCm: number;
}

interface BoxCMProps {
  structure: DerivedStructure;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  material: THREE.Material;
  castShadow?: boolean;
}

export function BoxCM({
  structure: s,
  x,
  y,
  z,
  w,
  h,
  d,
  material,
  castShadow = true,
}: BoxCMProps) {
  return (
    <mesh
      position={[
        toWorldX(s, x + w / 2),
        toWorldY(y + h / 2),
        toWorldZ(s, z + d / 2),
      ]}
      castShadow={castShadow}
      receiveShadow
    >
      <boxGeometry args={[cm(w), cm(h), cm(d)]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

export function Walls3D({ structure: s, wallHeightCm: H }: Walls3DProps) {
  const materials = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.85,
      }),
      wallTop: new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.9,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
        metalness: 0.2,
      }),
      frame: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.4,
        metalness: 0.5,
      }),
      door: new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.65,
      }),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((material) => material.dispose());
    };
  }, [materials]);

  const t = s.outerWallThick;
  const ti = s.wallThick;
  let keyCounter = 0;

  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    castShadow = true,
  ) => {
    keyCounter += 1;
    return (
      <BoxCM
        key={`wall-${keyCounter}`}
        structure={s}
        x={x}
        y={y}
        z={z}
        w={w}
        h={h}
        d={d}
        material={material}
        castShadow={castShadow}
      />
    );
  };

  const addTopWallSegment = (
    x1: number,
    x2: number,
    hasWindow = false,
    sillCm = 80,
    winTopCm = 220,
  ) => {
    const w = x2 - x1;
    if (!hasWindow || H <= sillCm) {
      return [box(x1, 0, -t, w, H, t, materials.wall)];
    }
    const nodes: ReactNode[] = [];
    nodes.push(box(x1, 0, -t, w, sillCm, t, materials.wall));

    const topY = Math.min(H, winTopCm);
    const winH = topY - sillCm;
    if (winH > 2) {
      nodes.push(
        box(x1, sillCm, -t + 3, w, winH, 3, materials.glass, false),
      );
      nodes.push(
        box(x1, sillCm, -t + 1.5, w, 3, 6, materials.frame, false),
      );
      nodes.push(
        box(x1, topY - 3, -t + 1.5, w, 3, 6, materials.frame, false),
      );
      if (w > 120) {
        nodes.push(
          box(x1 + w / 3, sillCm, -t + 2, 3, winH, 5, materials.frame, false),
        );
        nodes.push(
          box(
            x1 + (2 * w) / 3,
            sillCm,
            -t + 2,
            3,
            winH,
            5,
            materials.frame,
            false,
          ),
        );
      }
    }

    if (H > winTopCm) {
      nodes.push(box(x1, winTopCm, -t, w, H - winTopCm, t, materials.wall));
    }
    return nodes;
  };

  const qWinZ1 = s.bedroomWindowY1;
  const qWinZ2 = s.bedroomWindowY2;
  const qSill = s.windows.bedroom.sill;
  const qWinTop = s.windows.bedroom.top;
  const topY = Math.min(H, qWinTop);

  const bathWinStart = s.xBathEnd - s.windows.bath.offsetFromBathEnd;
  const bathWinEnd = bathWinStart + s.windows.bath.width;
  const kitchenWinStart = s.xBathEnd + s.windows.kitchen.offsetFromBathStart;
  const kitchenWinEnd = kitchenWinStart + s.windows.kitchen.width;

  return (
    <group>
      {addTopWallSegment(-t, bathWinStart, false)}
      {addTopWallSegment(
        bathWinStart,
        bathWinEnd,
        true,
        s.windows.bath.sill,
        s.windows.bath.top,
      )}
      {addTopWallSegment(bathWinEnd, kitchenWinStart, false)}
      {addTopWallSegment(
        kitchenWinStart,
        kitchenWinEnd,
        true,
        s.windows.kitchen.sill,
        s.windows.kitchen.top,
      )}
      {addTopWallSegment(kitchenWinEnd, s.xWinMainStart, false)}
      {addTopWallSegment(
        s.xWinMainStart,
        s.xWinMainEnd,
        true,
        s.windowSill,
        s.windows.living.top,
      )}
      {addTopWallSegment(s.xWinMainEnd, s.totalW + t, false)}

      {box(-t, 0, s.totalH, s.totalW + 2 * t, H, t, materials.wall)}

      {box(-t, 0, 0, t, H, s.entryDoorY1, materials.wall)}
      {box(
        -t,
        0,
        s.entryDoorY2,
        t,
        H,
        s.totalH - s.entryDoorY2,
        materials.wall,
      )}
      {(() => {
        const doorH = Math.min(H, s.entryDoor.height);
        return (
          <>
            {box(
              -t + 2,
              0,
              s.entryDoorY1,
              4,
              doorH,
              s.entryDoor.width,
              materials.door,
            )}
            {H > s.entryDoor.height
              ? box(
                  -t,
                  s.entryDoor.height,
                  s.entryDoorY1,
                  t,
                  H - s.entryDoor.height,
                  s.entryDoor.width,
                  materials.wall,
                )
              : null}
          </>
        );
      })()}

      {box(s.totalW, 0, 0, t, H, qWinZ1, materials.wall)}
      {box(
        s.totalW,
        0,
        qWinZ2,
        t,
        H,
        s.totalH - qWinZ2,
        materials.wall,
      )}
      {H <= qSill
        ? box(s.totalW, 0, qWinZ1, t, H, qWinZ2 - qWinZ1, materials.wall)
        : (
            <>
              {box(s.totalW, 0, qWinZ1, t, qSill, qWinZ2 - qWinZ1, materials.wall)}
              {box(
                s.totalW + 3,
                qSill,
                qWinZ1,
                3,
                topY - qSill,
                qWinZ2 - qWinZ1,
                materials.glass,
                false,
              )}
              {box(
                s.totalW + 2,
                qSill,
                qWinZ1,
                6,
                3,
                qWinZ2 - qWinZ1,
                materials.frame,
                false,
              )}
              {box(
                s.totalW + 2,
                topY - 3,
                qWinZ1,
                6,
                3,
                qWinZ2 - qWinZ1,
                materials.frame,
                false,
              )}
              {box(
                s.totalW + 2,
                qSill,
                (qWinZ1 + qWinZ2) / 2,
                5,
                topY - qSill,
                3,
                materials.frame,
                false,
              )}
              {H > qWinTop
                ? box(
                    s.totalW,
                    qWinTop,
                    qWinZ1,
                    t,
                    H - qWinTop,
                    qWinZ2 - qWinZ1,
                    materials.wall,
                  )
                : null}
            </>
          )}

      {box(
        s.xBathEnd - ti / 2,
        0,
        0,
        ti,
        H,
        s.bathTotalH,
        materials.wall,
      )}

      {box(0, 0, s.wallFridgeInternal, s.bathDoorX1, H, ti, materials.wall)}
      {box(
        s.bathDoorX2,
        0,
        s.wallFridgeInternal,
        s.xBathEnd - s.bathDoorX2,
        H,
        ti,
        materials.wall,
      )}
      {(() => {
        const doorH = Math.min(H, s.bathDoor.height);
        return (
          <>
            {box(
              s.bathDoorX1,
              0,
              s.wallFridgeInternal + 1.5,
              s.bathDoor.width,
              doorH,
              4,
              materials.door,
            )}
            {H > s.bathDoor.height
              ? box(
                  s.bathDoorX1,
                  s.bathDoor.height,
                  s.wallFridgeInternal,
                  s.bathDoor.width,
                  H - s.bathDoor.height,
                  ti,
                  materials.wall,
                )
              : null}
          </>
        );
      })()}

      {box(
        s.xBathEnd,
        0,
        s.wallFridgeInternal,
        s.muretWidth,
        Math.min(H, s.muretHeight),
        5,
        materials.wallTop,
      )}

      {box(
        s.xDivWall - ti / 2,
        0,
        s.doorRoom,
        ti,
        H,
        s.wallDivRoom,
        materials.wall,
      )}
      {H > s.roomDoor.height
        ? box(
            s.xDivWall - ti / 2,
            s.roomDoor.height,
            0,
            ti,
            H - s.roomDoor.height,
            s.doorRoom,
            materials.wall,
          )
        : null}
    </group>
  );
}
