import { useMemo, type ReactNode } from 'react';
import type { DerivedStructure } from '../../core/types';
import { getSceneMaterials } from './materials';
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
  material: import('three').Material;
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
  const mats = useMemo(() => getSceneMaterials(s), [s]);

  const t = s.outerWallThick;
  const ti = s.wallThick;
  const totalW = s.totalW;
  let keyCounter = 0;

  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: import('three').Material,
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

  const addWindow = (
    axis: 'z' | 'x',
    a1: number,
    a2: number,
    sill: number,
    top: number,
    panels: number,
    glassMaterial: import('three').Material,
  ): ReactNode[] => {
    const nodes: ReactNode[] = [];
    const add = (
      a: number,
      y: number,
      u: number,
      lenA: number,
      h: number,
      depth: number,
      material: import('three').Material,
    ) => {
      if (axis === 'z') {
        nodes.push(box(a, y, -(u + depth), lenA, h, depth, material, false));
      } else {
        nodes.push(box(totalW + u, y, a, depth, h, lenA, material, false));
      }
    };

    const frameW = 4.5;
    const frameDepth = panels === 3 ? 4.6 : 4.4;
    const uFrame = t - 0.7 - frameDepth;
    const embed = 0.35;
    const innerA1 = a1 + frameW;
    const innerA2 = a2 - frameW;
    const innerW = innerA2 - innerA1;
    const innerSill = sill + frameW;
    const innerTop = top - frameW;
    const innerH = innerTop - innerSill;

    add(a1 - embed, sill - embed, uFrame, frameW + embed, top - sill + 2 * embed, frameDepth, mats.aluminumWhite);
    add(a2 - frameW, sill - embed, uFrame, frameW + embed, top - sill + 2 * embed, frameDepth, mats.aluminumWhite);
    add(innerA1, top - frameW, uFrame, innerW, frameW + embed, frameDepth, mats.aluminumWhite);
    add(innerA1, sill - embed, uFrame, innerW, frameW + embed, frameDepth, mats.aluminumWhite);

    const leafDepth = panels === 3 ? 1.2 : 1.7;
    const gap = panels === 3 ? 0.1 : 0.12;
    const totalLeaf = panels * leafDepth + (panels - 1) * gap;
    const leafStartU = uFrame + (frameDepth - totalLeaf) / 2;
    const segment = innerW / panels;
    const stile = 3;
    const bottomRail = 4.2;

    for (let i = 0; i < panels; i += 1) {
      const u0 = leafStartU + i * (leafDepth + gap);
      const baseStart = innerA1 + i * segment;
      const baseEnd = baseStart + segment;
      const aStart = i === 0 ? baseStart : baseStart - 1;
      const aEnd = i === panels - 1 ? baseEnd : baseEnd + 1;
      const leafW = aEnd - aStart;
      add(aStart, innerSill, u0, stile, innerH, leafDepth, mats.aluminumWhite);
      add(aEnd - stile, innerSill, u0, stile, innerH, leafDepth, mats.aluminumWhite);
      add(aStart + stile, innerTop - stile, u0, leafW - 2 * stile, stile, leafDepth, mats.aluminumWhite);
      add(aStart + stile, innerSill, u0, leafW - 2 * stile, bottomRail, leafDepth, mats.aluminumWhite);
      add(
        aStart + stile - 0.25,
        innerSill + bottomRail - 0.25,
        u0 + leafDepth / 2 - 0.25,
        leafW - 2 * stile + 0.5,
        innerH - stile - bottomRail + 0.5,
        0.5,
        glassMaterial,
      );
    }

    for (let i = 1; i < panels; i += 1) {
      const seam = innerA1 + i * segment;
      const latchU = leafStartU + (i - 1) * (leafDepth + gap) - 0.55;
      add(seam - 0.7, innerSill + innerH / 2 - 4, latchU, 1.4, 8, 0.85, mats.metalDark);
    }

    add(a1 - 2, sill - 2.2, -1.4, a2 - a1 + 4, 2.4, 2.4, mats.trim);
    add(a1 - 2, sill - 1.5, t - 0.5, a2 - a1 + 4, 1.7, 2.5, mats.trim);

    return nodes;
  };

  const addZWindow = (
    x1: number,
    x2: number,
    sill: number,
    top: number,
    variant: 'main' | 'kitchen' | 'bath',
  ): ReactNode[] => [
    box(x1, 0, -t, x2 - x1, sill, t, mats.wall),
    box(x1, top, -t, x2 - x1, H - top, t, mats.wall),
    ...addWindow(
      'z',
      x1,
      x2,
      sill,
      top,
      variant === 'main' ? 3 : 2,
      variant === 'bath' ? mats.glassFrosted : mats.glass,
    ),
  ];

  const addXWindow = (
    z1: number,
    z2: number,
    sill: number,
    top: number,
  ): ReactNode[] => [
    box(totalW, 0, z1, t, sill, z2 - z1, mats.wall),
    box(totalW, top, z1, t, H - top, z2 - z1, mats.wall),
    ...addWindow('x', z1, z2, sill, top, 2, mats.glass),
  ];

  const qWinZ1 = s.bedroomWindowY1;
  const qWinZ2 = s.bedroomWindowY2;
  const qSill = s.windows.bedroom.sill;
  const qWinTop = s.windows.bedroom.top;

  const bathWinStart = s.xBathEnd - s.windows.bath.offsetFromBathEnd;
  const bathWinEnd = bathWinStart + s.windows.bath.width;
  const kitchenWinStart = s.xBathEnd + s.windows.kitchen.offsetFromBathStart;
  const kitchenWinEnd = kitchenWinStart + s.windows.kitchen.width;

  const entryDoorH = Math.min(H, s.entryDoor.height);
  const roomDoorH = Math.min(H, s.roomDoor.height);
  const entryMidY = (s.entryDoorY1 + s.entryDoorY2) / 2;

  const base = (
    x: number,
    z: number,
    w: number,
    d: number,
  ) => box(x, 0, z, w, 7, d, mats.baseboard, false);

  return (
    <group>
      {/* parede do fundo (topo da planta) */}
      {box(-t, 0, -t, bathWinStart + t, H, t, mats.wall)}
      {addZWindow(
        bathWinStart,
        bathWinEnd,
        s.windows.bath.sill,
        s.windows.bath.top,
        'bath',
      )}
      {box(
        bathWinEnd,
        0,
        -t,
        kitchenWinStart - bathWinEnd,
        H,
        t,
        mats.wall,
      )}
      {addZWindow(
        kitchenWinStart,
        kitchenWinEnd,
        s.windows.kitchen.sill,
        s.windows.kitchen.top,
        'kitchen',
      )}
      {box(
        kitchenWinEnd,
        0,
        -t,
        s.xWinMainStart - kitchenWinEnd,
        H,
        t,
        mats.wall,
      )}
      {addZWindow(
        s.xWinMainStart,
        s.xWinMainEnd,
        s.windowSill,
        s.windows.living.top,
        'main',
      )}
      {box(
        s.xWinMainEnd,
        0,
        -t,
        s.totalW + t - s.xWinMainEnd,
        H,
        t,
        mats.wall,
      )}

      {/* parede inferior */}
      {box(-t, 0, s.totalH, s.totalW + 2 * t, H, t, mats.wall)}

      {/* parede esquerda com porta de entrada */}
      {box(-t, 0, 0, t, H, s.entryDoorY1, mats.wall)}
      {box(
        -t,
        entryDoorH,
        s.entryDoorY1,
        t,
        H - entryDoorH,
        s.entryDoor.width,
        mats.wall,
      )}
      {box(
        -t,
        0,
        s.entryDoorY2,
        t,
        H,
        s.totalH - s.entryDoorY2,
        mats.wall,
      )}

      {/* folha da porta de entrada */}
      {box(
        -t + 2,
        0,
        s.entryDoorY1 + 0.5,
        4,
        entryDoorH - 0.5,
        s.entryDoor.width - 1,
        mats.doorCream,
        false,
      )}
      {box(
        -t + 6,
        110,
        s.entryDoorY1 + 14,
        0.6,
        82,
        s.entryDoor.width - 28,
        mats.doorPanel,
        false,
      )}
      {box(
        -t + 6,
        20,
        s.entryDoorY1 + 14,
        0.6,
        80,
        s.entryDoor.width - 28,
        mats.doorPanel,
        false,
      )}
      {box(
        -t + 6.2,
        93,
        s.entryDoorY2 - 16,
        0.8,
        16,
        4,
        mats.chrome,
        false,
      )}
      {box(
        -t + 6.8,
        100,
        s.entryDoorY2 - 24,
        1.1,
        2.2,
        10,
        mats.chrome,
        false,
      )}
      <mesh
        position={[
          toWorldX(s, -t + 6.2),
          toWorldY(156),
          toWorldZ(s, entryMidY),
        ]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1.5), cm(1.5), cm(1.2), 16]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>
      {box(0, 0, s.entryDoorY1 - 5, 1.4, 216, 5, mats.trim, false)}
      {box(0, 0, s.entryDoorY2, 1.4, 216, 5, mats.trim, false)}
      {box(0, 211, s.entryDoorY1 - 5, 1.4, 5, s.entryDoor.width + 10, mats.trim, false)}

      {/* parede direita com janela do quarto */}
      {box(s.totalW, 0, 0, t, H, qWinZ1, mats.wall)}
      {addXWindow(qWinZ1, qWinZ2, qSill, qWinTop)}
      {box(s.totalW, 0, qWinZ2, t, H, s.totalH - qWinZ2, mats.wall)}

      {/* divisória banheiro/cozinha */}
      {box(s.xBathEnd - ti / 2, 0, 0, ti, H, s.bathTotalH, mats.wall)}

      {/* parede banheiro/corredor + mureta */}
      {box(0, 0, s.wallFridgeInternal, s.bathDoorX1, H, ti, mats.wall)}
      {box(
        s.bathDoorX2,
        0,
        s.wallFridgeInternal,
        s.xBathEnd - s.bathDoorX2,
        H,
        ti,
        mats.wall,
      )}
      {box(
        s.bathDoorX1,
        s.bathDoor.height,
        s.wallFridgeInternal,
        s.bathDoor.width,
        H - s.bathDoor.height,
        ti,
        mats.wall,
      )}
      {box(
        s.xBathEnd,
        0,
        s.wallFridgeInternal,
        s.muretWidth,
        H,
        ti,
        mats.wall,
      )}

      {/* porta de correr de vidro fosco do banheiro */}
      {box(6, 1.5, s.wallFridgeInternal + ti + 0.6, 52, 208.5, 1.1, mats.glassFrosted, false)}
      {box(5.6, 1.2, s.wallFridgeInternal + ti + 0.3, 52.8, 3.2, 1.7, mats.brushedSteel, false)}
      {box(5.6, 207.2, s.wallFridgeInternal + ti + 0.3, 52.8, 3.2, 1.7, mats.brushedSteel, false)}
      {box(5.6, 1.2, s.wallFridgeInternal + ti + 0.3, 2.6, 209.2, 1.7, mats.brushedSteel, false)}
      {box(55.8, 1.2, s.wallFridgeInternal + ti + 0.3, 2.6, 209.2, 1.7, mats.brushedSteel, false)}
      {box(52.5, 92, s.wallFridgeInternal + ti + 1.8, 1.6, 20, 1.8, mats.chrome, false)}
      {box(0, 211.6, s.wallFridgeInternal + ti + 0.2, 126, 3.2, 2.2, mats.brushedSteel, false)}

      {/* divisória sala/quarto com vão aberto */}
      {box(
        s.xDivWall - ti / 2,
        0,
        s.doorRoom,
        ti,
        H,
        s.wallDivRoom,
        mats.wall,
      )}
      {box(
        s.xDivWall - ti / 2,
        roomDoorH,
        0,
        ti,
        H - roomDoorH,
        s.doorRoom,
        mats.wall,
      )}

      {/* rodapés */}
      {base(s.xIslandStart, 0, s.totalW - s.xIslandStart, 1.2)}
      {base(0, s.totalH - 1.2, s.totalW, 1.2)}
      {base(s.totalW - 1.2, 0, 1.2, s.totalH)}
      {base(0, s.bathTotalH, 1.2, s.entryDoorY1 - 5 - s.bathTotalH)}
      {base(0, s.entryDoorY2 + 5, 1.2, s.totalH - s.entryDoorY2 - 5)}
      {base(0, s.wallFridgeInternal + ti, s.bathDoorX1, 1.2)}
      {base(
        s.bathDoorX2,
        s.wallFridgeInternal + ti,
        s.xBathEnd + s.muretWidth - s.bathDoorX2,
        1.2,
      )}
      {base(s.xDivWall - ti / 2 - 1.2, s.doorRoom, 1.2, s.totalH - s.doorRoom)}
      {base(s.xDivWall + ti / 2, s.doorRoom, 1.2, s.totalH - s.doorRoom)}

      {/* laje / teto */}
      {box(-t, H, -t, s.totalW + 2 * t, t, s.totalH + 2 * t, mats.ceiling, false)}
    </group>
  );
}
