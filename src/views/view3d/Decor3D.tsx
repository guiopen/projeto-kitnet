import { useEffect, useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { DerivedStructure, ResolvedLayout } from '../../core/types';
import { getSceneMaterials } from './materials';
import { BoxCM } from './Walls3D';
import { CylCM, RBoxCM, TiledPlane } from './parts';
import { cm, toWorldX, toWorldY, toWorldZ } from './coords';

interface Decor3DProps {
  layout: ResolvedLayout;
}

interface LocalProps {
  s: DerivedStructure;
  mats: ReturnType<typeof getSceneMaterials>;
}

const KITCHEN_TILE = { cols: 3, rows: 3, tileW: 15, tileH: 15 };
const BATH_TILE = { cols: 3, rows: 3, tileW: 42, tileH: 32 };
const BORDER_TILE = { cols: 1, rows: 1, tileW: 110, tileH: 7.5 };

function KitchenDetails({ s, mats }: LocalProps) {
  const xBath = s.xBathEnd;
  const xIsland = s.xIslandStart;
  const tileH = 148;
  const borderY = tileH + 3.75;
  const kitWinStart = xBath + s.windows.kitchen.offsetFromBathStart;
  const kitWinEnd = kitWinStart + s.windows.kitchen.width;
  const kitSill = s.windows.kitchen.sill;
  const wallZ = 0.35;
  const leftWallX = xBath + s.wallThick / 2 + 0.4;

  return (
    <group>
      {/* azulejos da parede do fundo da cozinha */}
      <TiledPlane
        structure={s}
        at={[(xBath + kitWinStart) / 2, tileH / 2, wallZ]}
        width={kitWinStart - xBath}
        height={tileH}
        tile={KITCHEN_TILE}
        material={mats.kitchenTile}
      />
      <TiledPlane
        structure={s}
        at={[(kitWinStart + kitWinEnd) / 2, kitSill / 2, wallZ]}
        width={kitWinEnd - kitWinStart}
        height={kitSill}
        tile={KITCHEN_TILE}
        material={mats.kitchenTile}
      />
      <TiledPlane
        structure={s}
        at={[(kitWinEnd + xIsland) / 2, tileH / 2, wallZ]}
        width={xIsland - kitWinEnd}
        height={tileH}
        tile={KITCHEN_TILE}
        material={mats.kitchenTile}
      />
      <TiledPlane
        structure={s}
        at={[leftWallX, tileH / 2, (s.wallFridgeInternal - 0.5) / 2]}
        rotation={[0, Math.PI / 2, 0]}
        width={s.wallFridgeInternal - 0.5}
        height={tileH}
        tile={KITCHEN_TILE}
        material={mats.kitchenTile}
      />

      {/* faixa decorativa */}
      <TiledPlane
        structure={s}
        at={[(xBath + kitWinStart) / 2, borderY, wallZ + 0.2]}
        width={kitWinStart - xBath}
        height={7.5}
        tile={BORDER_TILE}
        material={mats.borderTile}
      />
      <TiledPlane
        structure={s}
        at={[(kitWinEnd + xIsland) / 2, borderY, wallZ + 0.2]}
        width={xIsland - kitWinEnd}
        height={7.5}
        tile={BORDER_TILE}
        material={mats.borderTile}
      />
      <TiledPlane
        structure={s}
        at={[leftWallX + 0.2, borderY, (s.wallFridgeInternal - 0.5) / 2]}
        rotation={[0, Math.PI / 2, 0]}
        width={s.wallFridgeInternal - 0.5}
        height={7.5}
        tile={BORDER_TILE}
        material={mats.borderTile}
      />

      {/* prateleira de madeira com mãos-francesas pretas */}
      <RBoxCM
        structure={s}
        x={leftWallX + 0.6}
        y={175}
        z={(s.wallFridgeInternal - 75) / 2}
        w={18.5}
        h={3.4}
        d={75}
        radius={0.6}
        material={mats.woodHoneyH}
      />
      {[7, 67].map((offset) => {
        const bz = (s.wallFridgeInternal - 75) / 2 + offset;
        return (
          <group key={offset}>
            <BoxCM
              structure={s}
              x={leftWallX}
              y={163}
              z={bz}
              w={1.2}
              h={12}
              d={2.6}
              material={mats.metalBlack}
              castShadow={false}
            />
            <BoxCM
              structure={s}
              x={leftWallX + 1}
              y={171.6}
              z={bz}
              w={16.8}
              h={3.4}
              d={2.6}
              material={mats.metalBlack}
              castShadow={false}
            />
          </group>
        );
      })}

      {/* planta da prateleira e vasinhos no peitoril */}
      <Plant
        s={s}
        x={leftWallX + 0.6 + 9.25}
        baseY={178.4}
        z={(s.wallFridgeInternal - 75) / 2 + 63}
        scale={0.95}
        pot="white"
        kind="leafy"
      />
      <Plant
        s={s}
        x={226}
        baseY={kitSill + 3.2}
        z={2.4}
        scale={0.42}
        pot="terracotta"
        kind="leafy"
      />
      <Plant
        s={s}
        x={233}
        baseY={kitSill + 3.2}
        z={2.2}
        scale={0.34}
        pot="terracotta"
        kind="leafy"
      />
    </group>
  );
}

function BathDetails({ s, mats }: LocalProps) {
  const wallXLeft = 0.3;
  const wallXRight = s.xBathEnd - s.wallThick / 2 - 0.3;
  const wallZBack = 0.3;
  const wallZFront = s.wallFridgeInternal - 0.3;
  const H = s.ceilingH;
  const winStart = s.xBathEnd - s.windows.bath.offsetFromBathEnd;
  const winEnd = winStart + s.windows.bath.width;
  const winSill = s.windows.bath.sill;
  const winTop = s.windows.bath.top;
  const doorX1 = s.bathDoorX1;
  const doorX2 = s.bathDoorX2;
  const doorTop = s.bathDoor.height;

  return (
    <group>
      {/* revestimento em porcelanato mármore nas quatro paredes */}
      <TiledPlane
        structure={s}
        at={[winStart / 2, H / 2, wallZBack]}
        width={winStart}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[(winStart + winEnd) / 2, winSill / 2, wallZBack]}
        width={winEnd - winStart}
        height={winSill}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[(winStart + winEnd) / 2, (winTop + H) / 2, wallZBack]}
        width={winEnd - winStart}
        height={H - winTop}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[(winEnd + s.xBathEnd) / 2, H / 2, wallZBack]}
        width={s.xBathEnd - winEnd}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[wallXLeft, H / 2, s.wallFridgeInternal / 2]}
        rotation={[0, Math.PI / 2, 0]}
        width={s.wallFridgeInternal}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[wallXRight, H / 2, s.wallFridgeInternal / 2]}
        rotation={[0, -Math.PI / 2, 0]}
        width={s.wallFridgeInternal}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[doorX1 / 2, H / 2, wallZFront]}
        rotation={[0, Math.PI, 0]}
        width={doorX1}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[(doorX2 + s.xBathEnd) / 2, H / 2, wallZFront]}
        rotation={[0, Math.PI, 0]}
        width={s.xBathEnd - doorX2}
        height={H}
        tile={BATH_TILE}
        material={mats.bathTile}
      />
      <TiledPlane
        structure={s}
        at={[(doorX1 + doorX2) / 2, (doorTop + H) / 2, wallZFront]}
        rotation={[0, Math.PI, 0]}
        width={doorX2 - doorX1}
        height={H - doorTop}
        tile={BATH_TILE}
        material={mats.bathTile}
      />

      {/* sancas / molduras brancas no teto do banheiro */}
      <BoxCM structure={s} x={0} y={H - 9.5} z={0.3} w={s.xBathEnd} h={9.5} d={4.4} material={mats.trim} castShadow={false} />
      <BoxCM structure={s} x={0.3} y={H - 9.5} z={0} w={4.4} h={9.5} d={s.wallFridgeInternal} material={mats.trim} castShadow={false} />
      <BoxCM
        structure={s}
        x={s.xBathEnd - s.wallThick / 2 - 4.6}
        y={H - 9.5}
        z={0}
        w={4.3}
        h={9.5}
        d={s.wallFridgeInternal}
        material={mats.trim}
        castShadow={false}
      />
      <BoxCM
        structure={s}
        x={0}
        y={H - 9.5}
        z={s.wallFridgeInternal - 4.6}
        w={s.xBathEnd}
        h={9.5}
        d={4.3}
        material={mats.trim}
        castShadow={false}
      />
      <BoxCM structure={s} x={0} y={H - 12} z={4.7} w={s.xBathEnd} h={2.5} d={1.8} material={mats.trim} castShadow={false} />

      {/* chuveiro: coluna, braço, ducha e misturador */}
      <CylCM
        structure={s}
        cx={34}
        y={92}
        cz={1.6}
        rTop={1.05}
        rBot={1.05}
        h={112}
        material={mats.chrome}
        segs={14}
        castShadow={false}
      />
      <mesh
        position={[toWorldX(s, 34), toWorldY(203.5), toWorldZ(s, 12.5)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1), cm(1), cm(22), 12]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>
      <CylCM
        structure={s}
        cx={34}
        y={200.4}
        cz={23.5}
        rTop={9.2}
        rBot={8.2}
        h={1.8}
        material={mats.chrome}
        segs={24}
        castShadow={false}
      />
      <CylCM
        structure={s}
        cx={34}
        y={202.2}
        cz={23.5}
        rTop={2.6}
        rBot={2.6}
        h={1.1}
        material={mats.chrome}
        segs={16}
        castShadow={false}
      />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[
            toWorldX(s, 34 + side * 5.2),
            toWorldY(110),
            toWorldZ(s, 1.9),
          ]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow={false}
        >
          <cylinderGeometry args={[cm(3.2), cm(3.6), cm(3.8), 16]} />
          <primitive object={mats.chrome} attach="material" />
        </mesh>
      ))}
      <mesh
        position={[toWorldX(s, 34), toWorldY(110), toWorldZ(s, 2.0)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(5), cm(5.6), cm(4.6), 20]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>
      <mesh
        position={[toWorldX(s, 23.5), toWorldY(112), toWorldZ(s, 1.8)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1.6), cm(1.6), cm(6), 12]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>
      <mesh
        position={[toWorldX(s, 34), toWorldY(104), toWorldZ(s, 1.7)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(0.7), cm(0.7), cm(30), 10]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>

      {/* ralo do box */}
      <BoxCM structure={s} x={83} y={0.22} z={30} w={11} h={0.35} d={11} material={mats.brushedSteel} castShadow={false} />
      <BoxCM structure={s} x={84.4} y={0.55} z={31.4} w={8.2} h={0.2} d={8.2} material={mats.metalDark} castShadow={false} />

      {/* porta-rolo na parede ao lado do vaso */}
      <BoxCM structure={s} x={27.5} y={62} z={s.wallFridgeInternal - 1.4} w={5} h={7} d={1.2} material={mats.chrome} castShadow={false} />
      <mesh
        position={[toWorldX(s, 30), toWorldY(64.5), toWorldZ(s, s.wallFridgeInternal - 7.5)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(4.4), cm(4.4), cm(9.5), 20]} />
        <primitive object={mats.fabricPillowWhite} attach="material" />
      </mesh>
      <mesh
        position={[toWorldX(s, 30), toWorldY(64.5), toWorldZ(s, s.wallFridgeInternal - 13)]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1.7), cm(1.7), cm(1.2), 16]} />
        <primitive object={mats.metalDark} attach="material" />
      </mesh>
    </group>
  );
}

interface CurtainPanelProps {
  s: DerivedStructure;
  orientation: 'x' | 'z';
  start: number;
  end: number;
  top: number;
  bottom: number;
  wallCoord: number;
  offset: number;
  amplitude: number;
  waves: number;
  material: THREE.Material;
}

function CurtainPanel({
  s,
  orientation,
  start,
  end,
  top,
  bottom,
  wallCoord,
  offset,
  amplitude,
  waves,
  material,
}: CurtainPanelProps) {
  const geometry = useMemo(() => {
    const segU = 40;
    const segV = 10;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let j = 0; j <= segV; j += 1) {
      const v = j / segV;
      const yCm = top - (top - bottom) * v;
      const ampFactor = 0.55 + 0.45 * v;
      for (let i = 0; i <= segU; i += 1) {
        const u = i / segU;
        const local = start + (end - start) * u;
        const wave =
          Math.sin(u * Math.PI * 2 * waves) * amplitude * ampFactor +
          Math.sin(u * Math.PI * 2 * waves * 0.47 + 1.4) * amplitude * 0.22;

        let worldX: number;
        let worldZ: number;
        if (orientation === 'x') {
          worldX = toWorldX(s, local);
          worldZ = toWorldZ(s, wallCoord + offset + wave);
        } else {
          worldX = toWorldX(s, wallCoord - offset - wave);
          worldZ = toWorldZ(s, local);
        }
        positions.push(worldX, toWorldY(yCm), worldZ);
        uvs.push(u * 1.2, 1 - v);
      }
    }

    for (let j = 0; j < segV; j += 1) {
      for (let i = 0; i < segU; i += 1) {
        const a = j * (segU + 1) + i;
        const b = a + 1;
        const c = a + segU + 1;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [s, orientation, start, end, top, bottom, wallCoord, offset, amplitude, waves]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} material={material} castShadow={false} receiveShadow />
  );
}

function Curtains({ s, mats }: LocalProps) {
  const mainStart = s.xWinMainStart;
  const mainEnd = s.xWinMainEnd;
  const rodY = 239.5;
  const rodZ = 8.5;

  const bedZ1 = s.bedroomWindowY1;
  const bedZ2 = s.bedroomWindowY2;

  const livingPanels = [
    { start: mainStart - 11, end: mainStart + 48, amp: 3.2, waves: 4.5 },
    { start: mainEnd - 42, end: mainEnd + 11, amp: 2.9, waves: 3.8 },
  ];

  return (
    <group>
      {/* varão da sala */}
      <mesh
        position={[toWorldX(s, (mainStart + mainEnd) / 2), toWorldY(rodY), toWorldZ(s, rodZ)]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1.2), cm(1.2), cm(mainEnd - mainStart + 40), 14]} />
        <primitive object={mats.trim} attach="material" />
      </mesh>
      {[mainStart - 21, mainEnd + 21].map((fx) => (
        <mesh
          key={fx}
          position={[toWorldX(s, fx), toWorldY(rodY), toWorldZ(s, rodZ)]}
          castShadow={false}
        >
          <sphereGeometry args={[cm(2.2), 16, 12]} />
          <primitive object={mats.trim} attach="material" />
        </mesh>
      ))}
      {[mainStart - 8, (mainStart + mainEnd) / 2, mainEnd + 8].map((bx) => (
        <mesh
          key={`br-${bx}`}
          position={[toWorldX(s, bx), toWorldY(rodY), toWorldZ(s, rodZ / 2)]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow={false}
        >
          <cylinderGeometry args={[cm(1), cm(1), cm(rodZ + 1.2), 10]} />
          <primitive object={mats.trim} attach="material" />
        </mesh>
      ))}
      {livingPanels.map((panel, index) => (
        <group key={index}>
          <CurtainPanel
            s={s}
            orientation="x"
            start={panel.start}
            end={panel.end}
            top={rodY - 2.2}
            bottom={3}
            wallCoord={0}
            offset={rodZ}
            amplitude={panel.amp}
            waves={panel.waves}
            material={mats.voile}
          />
          {Array.from({ length: 7 }, (_, ringIndex) => {
            const ringX =
              panel.start + 2 + ringIndex * ((panel.end - panel.start - 4) / 6);
            return (
              <mesh
                key={ringIndex}
                position={[
                  toWorldX(s, ringX),
                  toWorldY(rodY),
                  toWorldZ(s, rodZ),
                ]}
                rotation={[0, Math.PI / 2, 0]}
                castShadow={false}
              >
                <torusGeometry args={[cm(1.8), cm(0.24), 6, 14]} />
                <primitive object={mats.trim} attach="material" />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* varão e cortina do quarto (parede leste) */}
      <mesh
        position={[
          toWorldX(s, s.totalW - rodZ),
          toWorldY(rodY),
          toWorldZ(s, (bedZ1 + bedZ2) / 2 + 2),
        ]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(1.2), cm(1.2), cm(bedZ2 - bedZ1 + 38), 14]} />
        <primitive object={mats.trim} attach="material" />
      </mesh>
      {[bedZ1 - 15, bedZ2 + 21].map((fz) => (
        <mesh
          key={fz}
          position={[
            toWorldX(s, s.totalW - rodZ),
            toWorldY(rodY),
            toWorldZ(s, fz),
          ]}
          castShadow={false}
        >
          <sphereGeometry args={[cm(2.2), 16, 12]} />
          <primitive object={mats.trim} attach="material" />
        </mesh>
      ))}
      {[bedZ1 - 8, bedZ2 + 12].map((bz) => (
        <mesh
          key={`bbr-${bz}`}
          position={[
            toWorldX(s, s.totalW - rodZ / 2),
            toWorldY(rodY),
            toWorldZ(s, bz),
          ]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow={false}
        >
          <cylinderGeometry args={[cm(1), cm(1), cm(rodZ + 1.2), 10]} />
          <primitive object={mats.trim} attach="material" />
        </mesh>
      ))}
      <CurtainPanel
        s={s}
        orientation="z"
        start={bedZ2 - 44}
        end={bedZ2 + 16}
        top={rodY - 2.2}
        bottom={3}
        wallCoord={s.totalW}
        offset={rodZ}
        amplitude={3.1}
        waves={4.2}
        material={mats.voile}
      />
      {Array.from({ length: 7 }, (_, ringIndex) => {
        const rz = bedZ2 - 42 + ringIndex * ((56 - 4) / 6);
        return (
          <mesh
            key={ringIndex}
            position={[
              toWorldX(s, s.totalW - rodZ),
              toWorldY(rodY),
              toWorldZ(s, rz),
            ]}
            castShadow={false}
          >
            <torusGeometry args={[cm(1.8), cm(0.24), 6, 14]} />
            <primitive object={mats.trim} attach="material" />
          </mesh>
        );
      })}
    </group>
  );
}

function LivingMirror({ s, mats }: LocalProps) {
  const wallX = s.xDivWall - s.wallThick / 2;
  const centerZ = 178;
  const centerY = 148;
  const outerW = 90;
  const outerH = 106;
  const border = 5.5;
  const depth = 3.6;

  return (
    <group>
      <BoxCM
        structure={s}
        x={wallX - depth}
        y={centerY + outerH / 2 - border}
        z={centerZ - outerW / 2}
        w={depth}
        h={border}
        d={outerW}
        material={mats.mirrorFrameDark}
        castShadow={false}
      />
      <BoxCM
        structure={s}
        x={wallX - depth}
        y={centerY - outerH / 2}
        z={centerZ - outerW / 2}
        w={depth}
        h={border}
        d={outerW}
        material={mats.mirrorFrameDark}
        castShadow={false}
      />
      <BoxCM
        structure={s}
        x={wallX - depth}
        y={centerY - outerH / 2 + border}
        z={centerZ - outerW / 2}
        w={depth}
        h={outerH - 2 * border}
        d={border}
        material={mats.mirrorFrameDark}
        castShadow={false}
      />
      <BoxCM
        structure={s}
        x={wallX - depth}
        y={centerY - outerH / 2 + border}
        z={centerZ + outerW / 2 - border}
        w={depth}
        h={outerH - 2 * border}
        d={border}
        material={mats.mirrorFrameDark}
        castShadow={false}
      />
      <mesh
        position={[
          toWorldX(s, wallX - 2.1),
          toWorldY(centerY),
          toWorldZ(s, centerZ),
        ]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry
          args={[cm(outerW - 2 * border), cm(outerH - 2 * border)]}
        />
        <MeshReflectorMaterial
          resolution={256}
          blur={[0, 0]}
          mixBlur={0}
          mixStrength={1.25}
          mixContrast={1.04}
          mirror={0.82}
          roughness={0.1}
          metalness={0.35}
          color="#c7cbd0"
          depthScale={0}
          minDepthThreshold={0.9}
          maxDepthThreshold={1.05}
        />
      </mesh>
    </group>
  );
}

function Plant({
  s,
  x,
  baseY,
  z,
  scale = 1,
  pot = 'white',
  kind = 'leafy',
}: {
  s: DerivedStructure;
  x: number;
  baseY: number;
  z: number;
  scale?: number;
  pot?: 'white' | 'terracotta';
  kind?: 'leafy' | 'snake';
}) {
  const mats = useMemo(() => getSceneMaterials(s), [s]);
  const potMat = pot === 'white' ? mats.potWhite : mats.potTerracotta;
  const leaves = useMemo(() => {
    const items: Array<{
      angle: number;
      tilt: number;
      height: number;
      leafScale: number;
      material: THREE.Material;
      dist: number;
    }> = [];
    const count = kind === 'snake' ? 7 : 8;
    for (let i = 0; i < count; i += 1) {
      const frac = i / count;
      items.push({
        angle: frac * Math.PI * 2 + (i % 2) * 0.5,
        tilt: kind === 'snake' ? 0.08 + (i % 3) * 0.12 : 0.45 + (i % 3) * 0.2,
        height: kind === 'snake' ? 21 + (i % 4) * 5 : 9 + (i % 3) * 3.5,
        leafScale: kind === 'snake' ? 0.75 + (i % 2) * 0.2 : 1.6 + (i % 2) * 0.4,
        material:
          i % 3 === 0
            ? mats.leafDark
            : i % 3 === 1
              ? mats.leafGreen
              : mats.leafLight,
        dist: kind === 'snake' ? 0.9 : 3.4,
      });
    }
    return items;
  }, [kind, mats]);

  const potH = 8.5 * scale;
  const potRTop = 4.8 * scale;
  const potRBottom = 3.5 * scale;

  return (
    <group position={[toWorldX(s, x), toWorldY(baseY), toWorldZ(s, z)]}>
      <mesh position={[0, cm(potH / 2), 0]} castShadow>
        <cylinderGeometry args={[cm(potRTop), cm(potRBottom), cm(potH), 20]} />
        <primitive object={potMat} attach="material" />
      </mesh>
      <mesh position={[0, cm(potH + 0.2), 0]}>
        <cylinderGeometry args={[cm(potRTop * 0.9), cm(potRTop * 0.9), cm(0.6), 18]} />
        <primitive object={mats.soil} attach="material" />
      </mesh>
      {leaves.map((leaf, index) => {
        if (kind === 'snake') {
          const leafH = leaf.height * scale;
          const leanX = Math.cos(leaf.angle) * leaf.tilt * leafH * 0.35;
          const leanZ = Math.sin(leaf.angle) * leaf.tilt * leafH * 0.35;
          return (
            <mesh
              key={index}
              position={[
                cm(leanX),
                cm(potH + leafH / 2 - 1),
                cm(leanZ),
              ]}
              rotation={[leaf.tilt * Math.sin(leaf.angle), 0, -leaf.tilt * Math.cos(leaf.angle)]}
              scale={[1, 1, 0.42]}
              castShadow
            >
              <coneGeometry args={[cm(1.9 * scale * leaf.leafScale), cm(leafH), 6]} />
              <primitive object={leaf.material} attach="material" />
            </mesh>
          );
        }

        const stemH = leaf.height * scale;
        const dirX = Math.cos(leaf.angle);
        const dirZ = Math.sin(leaf.angle);
        const tipX = dirX * (leaf.dist * scale + stemH * Math.sin(leaf.tilt) * 0.7);
        const tipZ = dirZ * (leaf.dist * scale + stemH * Math.sin(leaf.tilt) * 0.7);
        const tipY = potH + stemH * Math.cos(leaf.tilt);
        return (
          <group key={index}>
            <mesh
              position={[cm(dirX * leaf.dist * scale * 0.35), cm(potH + stemH * 0.48), cm(dirZ * leaf.dist * scale * 0.35)]}
              rotation={[leaf.tilt * dirZ, 0, -leaf.tilt * dirX]}
              castShadow={false}
            >
              <cylinderGeometry args={[cm(0.28 * scale), cm(0.4 * scale), cm(stemH), 6]} />
              <primitive object={mats.leafDark} attach="material" />
            </mesh>
            <mesh
              position={[cm(tipX), cm(tipY), cm(tipZ)]}
              rotation={[0.25 * Math.sin(leaf.angle + 1), -leaf.angle, leaf.tilt * 0.65]}
              scale={[0.52, 0.09, 1.25]}
              castShadow
            >
              <sphereGeometry args={[cm(2.5 * scale * leaf.leafScale), 10, 8]} />
              <primitive object={leaf.material} attach="material" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function FlushLamp({
  s,
  mats,
  x,
  z,
  intensity = 8,
  emitLight = false,
}: LocalProps & { x: number; z: number; intensity?: number; emitLight?: boolean }) {
  return (
    <group position={[toWorldX(s, x), toWorldY(s.ceilingH), toWorldZ(s, z)]}>
      <mesh position={[0, cm(-1.4), 0]} castShadow={false}>
        <cylinderGeometry args={[cm(17.2), cm(17.2), cm(2.6), 32]} />
        <primitive object={mats.brushedSteel} attach="material" />
      </mesh>
      <mesh position={[0, cm(-2.2), 0]} scale={[1, 0.56, 1]} castShadow={false}>
        <sphereGeometry args={[cm(15.6), 28, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <primitive object={mats.lampGlass} attach="material" />
      </mesh>
      <mesh position={[0, cm(-10.6), 0]} castShadow={false}>
        <sphereGeometry args={[cm(1.8), 14, 10]} />
        <primitive object={mats.brushedSteel} attach="material" />
      </mesh>
      {emitLight ? (
        <pointLight
          position={[0, cm(-15), 0]}
          color="#ffd8a6"
          intensity={intensity}
          distance={7}
          decay={2}
          castShadow={false}
        />
      ) : null}
    </group>
  );
}

function SpotDouble({
  s,
  mats,
  x,
  z,
  rotation = 0,
  intensity = 7,
  color = '#ffd5a0',
  emitLight = true,
}: LocalProps & {
  x: number;
  z: number;
  rotation?: number;
  intensity?: number;
  color?: string;
  emitLight?: boolean;
}) {
  return (
    <group
      position={[toWorldX(s, x), toWorldY(s.ceilingH), toWorldZ(s, z)]}
      rotation={[0, rotation, 0]}
    >
      <mesh position={[0, cm(-1.6), 0]} castShadow={false}>
        <cylinderGeometry args={[cm(6.8), cm(6.2), cm(3.2), 24]} />
        <primitive object={mats.metalBlack} attach="material" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[cm(side * 6.2), cm(-6.2), 0]}
            rotation={[0.16, 0, side * 0.28]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(4.1), cm(4.6), cm(8.6), 18]} />
            <primitive object={mats.metalBlack} attach="material" />
          </mesh>
          <mesh position={[cm(side * 7.7), cm(-10.6), cm(1.6)]} castShadow={false}>
            <sphereGeometry args={[cm(2.9), 16, 12]} />
            <primitive object={mats.bulbWarm} attach="material" />
          </mesh>
        </group>
      ))}
      {emitLight ? (
        <pointLight
          position={[0, cm(-14), cm(2)]}
          color={color}
          intensity={intensity}
          distance={6.5}
          decay={2}
          castShadow={false}
        />
      ) : null}
    </group>
  );
}

function BathSconce({ s, mats }: LocalProps) {
  const wallX = s.xBathEnd - s.wallThick / 2 - 0.3;
  const y = 195;
  const z = 124;
  return (
    <group position={[toWorldX(s, wallX), toWorldY(y), toWorldZ(s, z)]}>
      <mesh
        position={[cm(-1.4), 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow={false}
      >
        <cylinderGeometry args={[cm(5.4), cm(5.4), cm(2.8), 22]} />
        <primitive object={mats.metalBlack} attach="material" />
      </mesh>
      <mesh position={[cm(-5.4), cm(0.6), 0]} castShadow={false}>
        <boxGeometry args={[cm(2.6), cm(2.8), cm(25)]} />
        <primitive object={mats.metalBlack} attach="material" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[cm(-7.2), cm(-1.8), cm(side * 8.5)]}
            rotation={[0, 0, -0.55]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(3.4), cm(3.9), cm(6.5), 18]} />
            <primitive object={mats.metalBlack} attach="material" />
          </mesh>
          <mesh
            position={[cm(-9.6), cm(-5.2), cm(side * 8.5)]}
            castShadow={false}
          >
            <sphereGeometry args={[cm(3), 16, 12]} />
            <primitive object={mats.bulbWarm} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WallPlates({ s, mats }: LocalProps) {
  const plateH = 11;
  const plateW = 7.5;
  const plates: Array<{
    wall: 'north' | 'south' | 'east' | 'westOfLiving' | 'eastOfLiving' | 'hall';
    pos: number;
    y: number;
    size?: number;
  }> = [
    { wall: 'north', pos: 452, y: 26 },
    { wall: 'north', pos: 260, y: 104 },
    { wall: 'westOfLiving', pos: 103, y: 102, size: 1 },
    { wall: 'westOfLiving', pos: 236, y: 26 },
    { wall: 'eastOfLiving', pos: 102, y: 102, size: 1 },
    { wall: 'eastOfLiving', pos: 238, y: 26 },
    { wall: 'east', pos: 216, y: 26 },
    { wall: 'east', pos: 64, y: 103, size: 1 },
    { wall: 'south', pos: 480, y: 26 },
    { wall: 'south', pos: 812, y: 26 },
    { wall: 'hall', pos: 121, y: 101, size: 1 },
    { wall: 'hall', pos: 24, y: 27 },
  ];

  return (
    <group>
      {plates.map((p, index) => {
        const w = p.size ? 6.5 : plateW;
        const h = p.size ? 6.5 : plateH;
        const wallX = s.xDivWall;
        const halfTi = s.wallThick / 2;
        if (p.wall === 'north') {
          return (
            <BoxCM
              key={index}
              structure={s}
              x={p.pos - w / 2}
              y={p.y}
              z={0}
              w={w}
              h={h}
              d={0.9}
              material={mats.trim}
              castShadow={false}
            />
          );
        }
        if (p.wall === 'south') {
          return (
            <BoxCM
              key={index}
              structure={s}
              x={p.pos - w / 2}
              y={p.y}
              z={s.totalH - 0.9}
              w={w}
              h={h}
              d={0.9}
              material={mats.trim}
              castShadow={false}
            />
          );
        }
        if (p.wall === 'east') {
          return (
            <BoxCM
              key={index}
              structure={s}
              x={s.totalW - 0.9}
              y={p.y}
              z={p.pos - w / 2}
              w={0.9}
              h={h}
              d={w}
              material={mats.trim}
              castShadow={false}
            />
          );
        }
        if (p.wall === 'westOfLiving') {
          return (
            <BoxCM
              key={index}
              structure={s}
              x={wallX - halfTi - 0.9}
              y={p.y}
              z={p.pos - w / 2}
              w={0.9}
              h={h}
              d={w}
              material={mats.trim}
              castShadow={false}
            />
          );
        }
        if (p.wall === 'eastOfLiving') {
          return (
            <BoxCM
              key={index}
              structure={s}
              x={wallX + halfTi}
              y={p.y}
              z={p.pos - w / 2}
              w={0.9}
              h={h}
              d={w}
              material={mats.trim}
              castShadow={false}
            />
          );
        }
        return (
          <BoxCM
            key={index}
            structure={s}
            x={p.pos - w / 2}
            y={p.y}
            z={s.wallFridgeInternal + s.wallThick}
            w={w}
            h={h}
            d={0.9}
            material={mats.trim}
            castShadow={false}
          />
        );
      })}
    </group>
  );
}

export function Decor3D({ layout }: Decor3DProps) {
  const s = layout.structure;
  const mats = useMemo(() => getSceneMaterials(s), [s]);

  return (
    <group>
      <KitchenDetails s={s} mats={mats} />
      <BathDetails s={s} mats={mats} />
      <Curtains s={s} mats={mats} />
      <LivingMirror s={s} mats={mats} />
      <WallPlates s={s} mats={mats} />

      {/* luminárias e luzes quentes */}
      <FlushLamp
        s={s}
        mats={mats}
        x={(s.xIslandEnd + s.xDivWall) / 2}
        z={s.totalH / 2}
        intensity={5.2}
        emitLight
      />
      <FlushLamp
        s={s}
        mats={mats}
        x={(s.xDivWall + s.totalW) / 2}
        z={s.totalH / 2}
        intensity={3.8}
      />
      <SpotDouble
        s={s}
        mats={mats}
        x={s.xBathEnd + 78}
        z={58}
        rotation={0.4}
        intensity={4.2}
      />
      <SpotDouble
        s={s}
        mats={mats}
        x={72}
        z={228}
        rotation={1.2}
        intensity={2.2}
        emitLight={false}
      />
      <SpotDouble
        s={s}
        mats={mats}
        x={86}
        z={128}
        rotation={0.9}
        intensity={2.6}
        color="#ffe9d2"
      />
      <BathSconce s={s} mats={mats} />

      {/* planta do banheiro (espada-de-são-jorge) sobre a bancada */}
      <Plant s={s} x={166.5} baseY={95.2} z={94} scale={0.62} pot="white" kind="snake" />

      {/* gancho de toalha cromado na parede do banheiro */}
      <mesh
        position={[
          toWorldX(s, 146),
          toWorldY(104),
          toWorldZ(s, s.xBathEnd - s.wallThick / 2 - 1.4),
        ]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow={false}
      >
        <torusGeometry args={[cm(7), cm(0.6), 8, 24]} />
        <primitive object={mats.chrome} attach="material" />
      </mesh>
      <BoxCM
        structure={s}
        x={143.5}
        y={109}
        z={s.xBathEnd - s.wallThick / 2 - 2.2}
        w={5}
        h={2.5}
        d={2.2}
        material={mats.chrome}
        castShadow={false}
      />
    </group>
  );
}
