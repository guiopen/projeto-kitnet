import { useEffect, useMemo } from 'react';
import { MeshReflectorMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type {
  DerivedStructure,
  ResolvedFurniture,
  ResolvedLayout,
} from '../../core/types';
import { cm, toWorldX, toWorldY, toWorldZ } from './coords';
import { BoxCM } from './Walls3D';
import { CylCM, RBoxCM, TiledPlane } from './parts';
import { getSceneMaterials, type SceneMaterials } from './materials';

interface Furniture3DProps {
  layout: ResolvedLayout;
}

type Materials = SceneMaterials;

const ISLAND_TILE = { cols: 4, rows: 4, tileW: 10, tileH: 10 };

function CurvedTube({
  structure: s,
  points,
  radius = 1.1,
  material,
  segments = 30,
  radial = 10,
}: {
  structure: DerivedStructure;
  points: Array<[number, number, number]>;
  radius?: number;
  material: THREE.Material;
  segments?: number;
  radial?: number;
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(
        ([px, py, pz]) =>
          new THREE.Vector3(toWorldX(s, px), toWorldY(py), toWorldZ(s, pz)),
      ),
      false,
      'catmullrom',
      0.35,
    );
    return new THREE.TubeGeometry(curve, segments, cm(radius), radial, false);
  }, [s, points, radius, segments, radial]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} castShadow={false} receiveShadow>
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function IslandTopMesh({
  item,
  structure: s,
  material,
  baseHeight,
  thickness,
  hole,
}: {
  item: ResolvedFurniture;
  structure: DerivedStructure;
  material: THREE.Material;
  baseHeight: number;
  thickness: number;
  hole: { cx: number; cz: number; radius: number };
}) {
  const geometry = useMemo(() => {
    const { x, y, width: w, depth: d } = item;
    const r = 0.9;
    const shape = new THREE.Shape();
    shape.moveTo(cm(x + r), -cm(y));
    shape.lineTo(cm(x + w - r), -cm(y));
    shape.quadraticCurveTo(cm(x + w), -cm(y), cm(x + w), -cm(y + r));
    shape.lineTo(cm(x + w), -cm(y + d - r));
    shape.quadraticCurveTo(cm(x + w), -cm(y + d), cm(x + w - r), -cm(y + d));
    shape.lineTo(cm(x + r), -cm(y + d));
    shape.quadraticCurveTo(cm(x), -cm(y + d), cm(x), -cm(y + d - r));
    shape.lineTo(cm(x), -cm(y + r));
    shape.quadraticCurveTo(cm(x), -cm(y), cm(x + r), -cm(y));
    shape.closePath();

    const holePath = new THREE.Path();
    holePath.absarc(
      cm(hole.cx),
      -cm(hole.cz),
      cm(hole.radius),
      0,
      Math.PI * 2,
      true,
    );
    shape.holes.push(holePath);

    return new THREE.ExtrudeGeometry(shape, {
      depth: cm(thickness),
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 32,
    });
  }, [item, thickness, hole.cx, hole.cz, hole.radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[toWorldX(s, 0), cm(baseHeight), toWorldZ(s, 0)]}
      castShadow
      receiveShadow
    />
  );
}

function renderItem(
  item: ResolvedFurniture,
  s: DerivedStructure,
  mats: Materials,
) {
  const meta = item.meta as Record<string, any>;
  const { x, y, width: w, depth: d } = item;

  switch (item.id) {
    case 'bathBox': {
      const glassH = 195;
      const frontZ = y + d - 2.7;
      const panelQuads: Array<[number, number]> = [
        [x + 2.5, x + 60],
        [x + 61.2, x + 113.5],
        [x + 114.7, x + w - 2.5],
      ];
      return (
        <>
          {panelQuads.map(([a, b], index) => (
            <BoxCM
              key={index}
              structure={s}
              x={a}
              y={2.2}
              z={frontZ}
              w={b - a}
              h={glassH - 2}
              d={1.0}
              material={mats.glassShower}
              castShadow={false}
            />
          ))}
          <BoxCM
            structure={s}
            x={x + 1}
            y={0}
            z={frontZ - 1.2}
            w={w - 2}
            h={2.4}
            d={3.2}
            material={mats.brushedSteel}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + 1}
            y={glassH + 2.2}
            z={frontZ - 1.2}
            w={w - 2}
            h={2.7}
            d={3.2}
            material={mats.chrome}
            castShadow={false}
          />
          {[x + 2, x + 61, x + 114, x + w - 2.6].map((px) => (
            <BoxCM
              key={px}
              structure={s}
              x={px}
              y={2}
              z={frontZ - 1.0}
              w={2.2}
              h={glassH + 1.5}
              d={2.6}
              material={mats.brushedSteel}
              castShadow={false}
            />
          ))}
          <BoxCM
            structure={s}
            x={x + 63}
            y={92}
            z={frontZ - 2.2}
            w={1.5}
            h={22}
            d={2.2}
            material={mats.chrome}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + 63.6}
            y={110}
            z={frontZ - 4.2}
            w={0.9}
            h={1.8}
            d={4.4}
            material={mats.chrome}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + 63.6}
            y={92}
            z={frontZ - 4.2}
            w={0.9}
            h={1.8}
            d={4.4}
            material={mats.chrome}
            castShadow={false}
          />
        </>
      );
    }

    case 'toilet': {
      const cz = y + d / 2;
      return (
        <>
          <BoxCM
            structure={s}
            x={0.35}
            y={101}
            z={cz - 11}
            w={0.9}
            h={14}
            d={22}
            material={mats.brushedSteel}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={0.55}
            y={104}
            z={cz - 7.5}
            w={0.8}
            h={8}
            d={6.5}
            material={mats.trim}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={0.55}
            y={104}
            z={cz + 1}
            w={0.8}
            h={8}
            d={6.5}
            material={mats.trim}
            castShadow={false}
          />
          <RBoxCM
            structure={s}
            x={4}
            y={13}
            z={cz - 16}
            w={42}
            h={26}
            d={32}
            radius={11}
            material={mats.whiteEnamel}
          />
          <RBoxCM
            structure={s}
            x={2}
            y={29}
            z={cz - 13.5}
            w={46}
            h={13}
            d={27}
            radius={6}
            material={mats.whiteEnamel}
          />
          <RBoxCM
            structure={s}
            x={12}
            y={40}
            z={cz - 14}
            w={38}
            h={3.2}
            d={28}
            radius={1.4}
            material={mats.whiteEnamel}
          />
          <RBoxCM
            structure={s}
            x={11.5}
            y={42.8}
            z={cz - 14.6}
            w={39}
            h={2.6}
            d={29.2}
            radius={1.2}
            material={mats.whiteEnamel}
          />
          {[cz - 8, cz + 8].map((hz) => (
            <CylCM
              key={hz}
              structure={s}
              cx={13.5}
              y={45.2}
              cz={hz}
              rTop={1.3}
              rBot={1.3}
              h={0.9}
              material={mats.chrome}
              segs={14}
              castShadow={false}
            />
          ))}
        </>
      );
    }

    case 'bathSink': {
      const backX = s.xBathEnd - s.wallThick / 2 - 0.2;
      const frontX = x + 1.2;
      const shelfZ1 = y;
      const shelfZ2 = y + 23;
      const sinkZ1 = y + 23;
      const sinkZ2 = y + d;
      const basinX1 = x + 9.5;
      const basinX2 = x + 29.5;
      const basinZ1 = sinkZ1 + 16;
      const basinZ2 = sinkZ1 + 44;

      const points: Array<[number, number, number]> = [
        [x + 31.2, 87, basinZ1 + 10],
        [x + 31.2, 103, basinZ1 + 10],
        [x + 30.3, 112, basinZ1 + 10.4],
        [x + 25.8, 114.5, basinZ1 + 11],
        [x + 21.5, 111, basinZ1 + 11.5],
        [x + 20.3, 104, basinZ1 + 11.8],
        [x + 20, 100.5, basinZ1 + 12],
      ];

      return (
        <>
          {/* bloco esquerdo (soleira alta) e base da bancada */}
          <RBoxCM
            structure={s}
            x={frontX}
            y={0}
            z={shelfZ1 + 0.4}
            w={backX - frontX}
            h={91}
            d={shelfZ2 - shelfZ1 - 0.8}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={frontX}
            y={91}
            z={shelfZ1}
            w={backX - frontX}
            h={4}
            d={shelfZ2 - shelfZ1 + 1.4}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={frontX}
            y={0}
            z={sinkZ1 + 0.3}
            w={basinX1 - frontX}
            h={83}
            d={sinkZ2 - sinkZ1 - 0.6}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX2}
            y={0}
            z={sinkZ1 + 0.3}
            w={backX - basinX2}
            h={83}
            d={sinkZ2 - sinkZ1 - 0.6}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX1}
            y={0}
            z={sinkZ1 + 0.3}
            w={basinX2 - basinX1}
            h={83}
            d={basinZ1 - sinkZ1 - 0.3}
            radius={0.6}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX1}
            y={0}
            z={basinZ2}
            w={basinX2 - basinX1}
            h={83}
            d={sinkZ2 - basinZ2 - 0.3}
            radius={0.6}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX1}
            y={0}
            z={basinZ1}
            w={basinX2 - basinX1}
            h={75.2}
            d={basinZ2 - basinZ1}
            radius={0.3}
            material={mats.graniteBath}
          />

          {/* tampo em volta da cuba esculpida */}
          <RBoxCM
            structure={s}
            x={frontX}
            y={83}
            z={sinkZ1}
            w={basinX1 - frontX}
            h={4}
            d={sinkZ2 - sinkZ1}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX2}
            y={83}
            z={sinkZ1}
            w={backX - basinX2}
            h={4}
            d={sinkZ2 - sinkZ1}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX1}
            y={83}
            z={sinkZ1}
            w={basinX2 - basinX1}
            h={4}
            d={basinZ1 - sinkZ1}
            radius={0.8}
            material={mats.graniteBath}
          />
          <RBoxCM
            structure={s}
            x={basinX1}
            y={83}
            z={basinZ2}
            w={basinX2 - basinX1}
            h={4}
            d={sinkZ2 - basinZ2}
            radius={0.8}
            material={mats.graniteBath}
          />

          {/* fundo e paredes internas da cuba */}
          <RBoxCM
            structure={s}
            x={basinX1}
            y={75.4}
            z={basinZ1}
            w={basinX2 - basinX1}
            h={4}
            d={basinZ2 - basinZ1}
            radius={0.4}
            material={mats.graniteBath}
          />
          <BoxCM structure={s} x={basinX1} y={79.2} z={basinZ1} w={0.8} h={3.8} d={basinZ2 - basinZ1} material={mats.graniteBath} castShadow={false} />
          <BoxCM structure={s} x={basinX2 - 0.8} y={79.2} z={basinZ1} w={0.8} h={3.8} d={basinZ2 - basinZ1} material={mats.graniteBath} castShadow={false} />
          <BoxCM structure={s} x={basinX1} y={79.2} z={basinZ1} w={basinX2 - basinX1} h={3.8} d={0.8} material={mats.graniteBath} castShadow={false} />
          <BoxCM structure={s} x={basinX1} y={79.2} z={basinZ2 - 0.8} w={basinX2 - basinX1} h={3.8} d={0.8} material={mats.graniteBath} castShadow={false} />

          {/* ralo da cuba */}
          <CylCM
            structure={s}
            cx={(basinX1 + basinX2) / 2}
            y={79.4}
            cz={(basinZ1 + basinZ2) / 2}
            rTop={2.2}
            rBot={2.2}
            h={0.25}
            material={mats.chrome}
            segs={18}
            castShadow={false}
          />
          <CylCM
            structure={s}
            cx={(basinX1 + basinX2) / 2}
            y={79.65}
            cz={(basinZ1 + basinZ2) / 2}
            rTop={0.9}
            rBot={0.9}
            h={0.15}
            material={mats.metalDark}
            segs={14}
            castShadow={false}
          />

          {/* espelho de parede e rodopia de granito */}
          <BoxCM structure={s} x={backX - 2.3} y={87} z={sinkZ1} w={2.3} h={15} d={sinkZ2 - sinkZ1} material={mats.graniteBath} castShadow={false} />
          <BoxCM structure={s} x={backX - 2.3} y={95} z={shelfZ1} w={2.3} h={7} d={shelfZ2 - shelfZ1} material={mats.graniteBath} castShadow={false} />

          <BoxCM structure={s} x={backX - 2.6} y={175.2} z={91} w={2.6} h={1.8} d={66} material={mats.brushedSteel} castShadow={false} />
          <BoxCM structure={s} x={backX - 2.6} y={102} z={91} w={2.6} h={1.8} d={66} material={mats.brushedSteel} castShadow={false} />
          <BoxCM structure={s} x={backX - 2.6} y={103.8} z={91} w={2.6} h={71.4} d={1.8} material={mats.brushedSteel} castShadow={false} />
          <BoxCM structure={s} x={backX - 2.6} y={103.8} z={155.2} w={2.6} h={71.4} d={1.8} material={mats.brushedSteel} castShadow={false} />
          <mesh
            position={[
              toWorldX(s, backX - 2.1),
              toWorldY((102 + 177) / 2),
              toWorldZ(s, 124),
            ]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <planeGeometry args={[cm(62.4), cm(75 - 3.6)]} />
            <MeshReflectorMaterial
              resolution={256}
              blur={[0, 0]}
              mixBlur={0}
              mixStrength={1.35}
              mixContrast={1.04}
              mirror={0.84}
              roughness={0.1}
              metalness={0.3}
              color="#c7ccd0"
              depthScale={0}
              minDepthThreshold={0.9}
              maxDepthThreshold={1.05}
            />
          </mesh>

          {/* torneira alta cromada */}
          <CurvedTube structure={s} points={points} radius={1.0} material={mats.chrome} segments={36} radial={12} />
          <CylCM
            structure={s}
            cx={x + 31.2}
            y={87}
            cz={basinZ1 + 10}
            rTop={2.2}
            rBot={2.5}
            h={2.2}
            material={mats.chrome}
            segs={20}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + 32.5}
            y={90.8}
            z={basinZ1 + 10.8}
            w={5.5}
            h={1.3}
            d={1.3}
            material={mats.chrome}
            castShadow={false}
          />
        </>
      );
    }

    case 'shoeRack':
      return (
        <>
          <RBoxCM structure={s} x={x} y={0} z={y + 0.5} w={2.4} h={45.5} d={d - 1} radius={0.7} material={mats.woodHoney} />
          <RBoxCM structure={s} x={x + w - 2.4} y={0} z={y + 0.5} w={2.4} h={45.5} d={d - 1} radius={0.7} material={mats.woodHoney} />
          <RBoxCM structure={s} x={x} y={45.5} z={y} w={w} h={2.2} d={d} radius={0.5} material={mats.woodHoneyH} />
          <RBoxCM structure={s} x={x + 2.4} y={33.5} z={y + 1} w={w - 4.8} h={2} d={d - 2} radius={0.4} material={mats.woodHoneyH} />
          <RBoxCM structure={s} x={x + 2.4} y={21} z={y + 1} w={w - 4.8} h={2} d={d - 2} radius={0.4} material={mats.woodHoneyH} />
          <RBoxCM structure={s} x={x + 2.4} y={8.5} z={y + 1} w={w - 4.8} h={2} d={d - 2} radius={0.4} material={mats.woodHoneyH} />
          <BoxCM structure={s} x={x + 1.5} y={1.5} z={y + d - 2} w={w - 3} h={4} d={1.2} material={mats.woodHoney} castShadow={false} />
        </>
      );

    case 'fridge': {
      const handleTopY = meta.handleTopY as number;
      const handleTopH = meta.handleTopHeight as number;
      const handleBottomY = meta.handleBottomY as number;
      const handleBottomH = meta.handleBottomHeight as number;
      return (
        <>
          {[
            [x + 7, y + 7],
            [x + 7, y + d - 7],
            [x + w - 9, y + 7],
            [x + w - 9, y + d - 7],
          ].map(([fx, fz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={fx}
              y={0}
              cz={fz}
              rTop={2.1}
              rBot={2.1}
              h={4}
              material={mats.blackPlastic}
              segs={12}
              castShadow={false}
            />
          ))}
          <RBoxCM
            structure={s}
            x={x + 1.2}
            y={3}
            z={y + 0.8}
            w={w - 2.4}
            h={item.heightCm - 3}
            d={d - 1.6}
            radius={2.2}
            material={mats.fridgeGray}
          />
          <BoxCM
            structure={s}
            x={x + w - 1.6}
            y={115.8}
            z={y + 2.5}
            w={0.9}
            h={1.5}
            d={d - 5}
            material={mats.metalDark}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + w - 1.6}
            y={166.2}
            z={y + 2.5}
            w={0.9}
            h={0.8}
            d={d - 5}
            material={mats.metalDark}
            castShadow={false}
          />
          {[
            [handleTopY, handleTopH],
            [handleBottomY, handleBottomH],
          ].map(([hy, hh], index) => (
            <group key={index}>
              <CylCM
                structure={s}
                cx={x + w + 1.7}
                y={hy}
                cz={y + 7.5}
                rTop={1.1}
                rBot={1.1}
                h={hh}
                material={mats.metalDark}
                segs={14}
              />
              {[hy + 2.5, hy + hh - 2.5].map((cy) => (
                <BoxCM
                  key={cy}
                  structure={s}
                  x={x + w - 1.2}
                  y={cy}
                  z={y + 6.4}
                  w={2.9}
                  h={1.5}
                  d={2.2}
                  material={mats.metalDark}
                  castShadow={false}
                />
              ))}
            </group>
          ))}
          <BoxCM
            structure={s}
            x={x + w - 1.2}
            y={156}
            z={y + d - 30}
            w={0.6}
            h={3.4}
            d={13}
            material={mats.brushedSteel}
            castShadow={false}
          />
        </>
      );
    }

    case 'washer': {
      const frontX = x + w - 0.9;
      const doorZ = y + d / 2;
      return (
        <>
          <BoxCM structure={s} x={x + 7} y={0} z={y + 7} w={7} h={3.2} d={7} material={mats.blackPlastic} castShadow={false} />
          <BoxCM structure={s} x={x + 7} y={0} z={y + d - 14} w={7} h={3.2} d={7} material={mats.blackPlastic} castShadow={false} />
          <BoxCM structure={s} x={x + w - 14} y={0} z={y + 7} w={7} h={3.2} d={7} material={mats.blackPlastic} castShadow={false} />
          <RBoxCM
            structure={s}
            x={x + 0.8}
            y={2.6}
            z={y + 0.8}
            w={w - 1.6}
            h={item.heightCm - 2.6}
            d={d - 1.6}
            radius={2.8}
            material={mats.whiteEnamel}
          />
          <RBoxCM
            structure={s}
            x={frontX - 1.1}
            y={68.5}
            z={y + 3.5}
            w={1.8}
            h={12.5}
            d={d - 7}
            radius={0.6}
            material={mats.blackPlastic}
          />
          <mesh
            position={[
              toWorldX(s, frontX + 0.5),
              toWorldY(75),
              toWorldZ(s, y + 12),
            ]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(3.4), cm(3.4), cm(1.8), 24]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
          <BoxCM
            structure={s}
            x={frontX + 0.65}
            y={72}
            z={y + d / 2 - 1}
            w={0.5}
            h={4.5}
            d={13}
            material={mats.screen}
            castShadow={false}
          />
          {/* porta circular frontal */}
          <mesh
            position={[toWorldX(s, frontX - 0.2), toWorldY(40), toWorldZ(s, doorZ)]}
            rotation={[0, Math.PI / 2, 0]}
            castShadow={false}
          >
            <torusGeometry args={[cm(19.3), cm(1.5), 12, 40]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
          <mesh
            position={[toWorldX(s, frontX - 0.5), toWorldY(40), toWorldZ(s, doorZ)]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(18), cm(18), cm(1.6), 36]} />
            <primitive object={mats.screen} attach="material" />
          </mesh>
          <mesh
            position={[toWorldX(s, frontX + 0.25), toWorldY(40), toWorldZ(s, doorZ)]}
            rotation={[0, Math.PI / 2, 0]}
            castShadow={false}
          >
            <torusGeometry args={[cm(13.2), cm(0.45), 8, 32]} />
            <primitive object={mats.brushedSteel} attach="material" />
          </mesh>
          <BoxCM
            structure={s}
            x={frontX}
            y={33}
            z={y + d - 18.5}
            w={2.2}
            h={10}
            d={2.2}
            material={mats.chrome}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={frontX - 0.8}
            y={55}
            z={y + 6}
            w={0.6}
            h={2.5}
            d={10}
            material={mats.brushedSteel}
            castShadow={false}
          />
        </>
      );
    }

    case 'cooktopCounter': {
      const frontX = x + w;
      const drawerHeights = [23.5, 23.5, 23.5];
      return (
        <>
          <BoxCM structure={s} x={x + 4} y={0} z={y + 3} w={w - 8} h={8} d={d - 6} material={mats.blackPlastic} castShadow={false} />
          <RBoxCM
            structure={s}
            x={x + 1}
            y={6}
            z={y + 1}
            w={w - 2}
            h={item.heightCm - 6}
            d={d - 2}
            radius={1.2}
            material={mats.whiteEnamel}
          />
          {drawerHeights.map((dh, index) => {
            const dy = 10 + index * 25;
            return (
              <group key={index}>
                <RBoxCM
                  structure={s}
                  x={frontX - 1}
                  y={dy}
                  z={y + 3}
                  w={2.4}
                  h={dh}
                  d={d - 6}
                  radius={0.8}
                  material={mats.whiteEnamel}
                />
                <BoxCM
                  structure={s}
                  x={frontX + 1.4}
                  y={dy + dh - 5}
                  z={y + d / 2 - 14}
                  w={2}
                  h={1.6}
                  d={28}
                  material={mats.chrome}
                  castShadow={false}
                />
              </group>
            );
          })}
        </>
      );
    }

    case 'kitchenCountertop': {
      return (
        <RBoxCM
          structure={s}
          x={x}
          y={item.elevationCm}
          z={y}
          w={w}
          h={item.heightCm}
          d={d}
          radius={0.9}
          material={mats.graniteDark}
        />
      );
    }

    case 'microwave': {
      const elev = item.elevationCm;
      const frontX = x + w;
      return (
        <>
          <RBoxCM
            structure={s}
            x={x + 1}
            y={elev + 1}
            z={y + 1}
            w={w - 2}
            h={item.heightCm - 1}
            d={d - 2}
            radius={1.6}
            material={mats.brushedSteel}
          />
          <BoxCM
            structure={s}
            x={frontX - 1}
            y={elev + 5}
            z={y + 3}
            w={0.9}
            h={item.heightCm - 10}
            d={d - 17}
            material={mats.screen}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={frontX - 1}
            y={elev + 5}
            z={y + d - 12}
            w={0.9}
            h={item.heightCm - 10}
            d={9}
            material={mats.blackPlastic}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={frontX - 0.1}
            y={elev + 7}
            z={y + 6}
            w={0.9}
            h={item.heightCm - 14}
            d={2}
            material={mats.chrome}
            castShadow={false}
          />
        </>
      );
    }

    case 'airFryer': {
      const elev = item.elevationCm;
      const frontX = x + w;
      return (
        <>
          <RBoxCM
            structure={s}
            x={x + 2}
            y={elev + 1}
            z={y + 2}
            w={w - 4}
            h={item.heightCm - 1}
            d={d - 4}
            radius={6}
            material={mats.blackPlastic}
          />
          <RBoxCM
            structure={s}
            x={frontX - 2}
            y={elev + 4}
            z={y + 4}
            w={2}
            h={item.heightCm - 10}
            d={d - 8}
            radius={1.4}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={frontX}
            y={elev + 15}
            z={y + d / 2 - 7}
            w={2}
            h={3}
            d={14}
            material={mats.chrome}
            castShadow={false}
          />
          <CylCM
            structure={s}
            cx={x + w / 2}
            y={elev + item.heightCm - 0.5}
            cz={y + d / 2}
            rTop={3.2}
            rBot={3.6}
            h={1.2}
            material={mats.brushedSteel}
            segs={20}
            castShadow={false}
          />
        </>
      );
    }

    case 'island': {
      const sink = meta.sink as {
        offsetX: number;
        offsetY: number;
        radius: number;
        innerRadius: number;
        bowlDepth: number;
        faucet: { offsetY: number; radiusTop: number; radiusBottom: number; height: number };
      };
      const cooktop = meta.cooktop as {
        widthX: number;
        depthY: number;
        marginFromEnd: number;
        thickness: number;
        burners: Array<{ dx: number; radius: number }>;
      };
      const baseInset = meta.baseInset as number;
      const baseHeight = meta.baseHeight as number;
      const topThickness = meta.topThickness as number;
      const baseMargin = baseInset / 2;
      const baseX = x + baseMargin;
      const baseW = w - baseInset;
      const baseZ = y;
      const baseD = d - baseMargin;
      const cx = x + sink.offsetX;
      const cz = y + sink.offsetY;
      const topY = baseHeight + topThickness;
      const sinkHoleRadius = sink.radius - 0.5;
      const basinBottomRadius = sink.innerRadius - 2;
      const basinDepth = sink.bowlDepth;
      const ctX = x + (w - cooktop.widthX) / 2;
      const ctZ = y + d - cooktop.marginFromEnd - cooktop.depthY;
      const faucetX = x + sink.offsetX;
      const faucetZ = y + sink.faucet.offsetY;
      const faucetPoints: Array<[number, number, number]> = [
        [faucetX, topY, faucetZ],
        [faucetX, topY + 13, faucetZ],
        [faucetX, topY + 21, faucetZ + 3],
        [faucetX, topY + 22.5, faucetZ + 11],
        [faucetX, topY + 16, faucetZ + 18],
        [faucetX, topY + 9.5, faucetZ + 20],
      ];

      return (
        <>
          {/* base branca + revestimento de azulejo nas faces */}
          <RBoxCM
            structure={s}
            x={baseX + 0.4}
            y={0}
            z={baseZ + 0.4}
            w={baseW - 0.8}
            h={baseHeight - basinDepth}
            d={baseD - 0.8}
            radius={0.6}
            material={mats.whitePlastic}
          />
          <TiledPlane
            structure={s}
            at={[baseX + 0.15, baseHeight / 2, baseZ + baseD / 2]}
            rotation={[0, -Math.PI / 2, 0]}
            width={baseD - 1.2}
            height={baseHeight}
            tile={ISLAND_TILE}
            material={mats.islandTile}
          />
          <TiledPlane
            structure={s}
            at={[baseX + baseW - 0.15, baseHeight / 2, baseZ + baseD / 2]}
            rotation={[0, Math.PI / 2, 0]}
            width={baseD - 1.2}
            height={baseHeight}
            tile={ISLAND_TILE}
            material={mats.islandTile}
          />
          <TiledPlane
            structure={s}
            at={[baseX + baseW / 2, baseHeight / 2, baseZ + baseD - 0.15]}
            width={baseW - 0.8}
            height={baseHeight}
            tile={ISLAND_TILE}
            material={mats.islandTile}
          />
          <TiledPlane
            structure={s}
            at={[baseX + baseW / 2, baseHeight / 2, baseZ + 0.15]}
            rotation={[0, Math.PI, 0]}
            width={baseW - 0.8}
            height={baseHeight}
            tile={ISLAND_TILE}
            material={mats.islandTile}
          />

          {/* tampo de granito com furo para a cuba */}
          <IslandTopMesh
            item={item}
            structure={s}
            material={mats.graniteDark}
            baseHeight={baseHeight}
            thickness={topThickness}
            hole={{ cx, cz, radius: sinkHoleRadius }}
          />

          {/* cuba inox embutida com profundidade */}
          <mesh
            position={[toWorldX(s, cx), toWorldY(topY - basinDepth / 2), toWorldZ(s, cz)]}
            receiveShadow
          >
            <cylinderGeometry
              args={[
                cm(sinkHoleRadius),
                cm(basinBottomRadius),
                cm(basinDepth),
                48,
                1,
                true,
              ]}
            />
            <primitive object={mats.sinkBowl} attach="material" />
          </mesh>
          <mesh
            position={[toWorldX(s, cx), toWorldY(topY - basinDepth), toWorldZ(s, cz)]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <circleGeometry args={[cm(basinBottomRadius), 48]} />
            <primitive object={mats.sinkBowl} attach="material" />
          </mesh>
          <CylCM
            structure={s}
            cx={cx}
            y={topY - basinDepth}
            cz={cz}
            rTop={2.2}
            rBot={2.2}
            h={0.25}
            material={mats.chrome}
            segs={18}
            castShadow={false}
          />
          <mesh
            position={[toWorldX(s, cx), toWorldY(topY + 0.1), toWorldZ(s, cz)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[cm(sink.radius), cm(0.55), 8, 44]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>

          {/* torneira goivete cromada */}
          <CurvedTube structure={s} points={faucetPoints} radius={1.15} material={mats.chrome} segments={34} radial={12} />
          <CylCM
            structure={s}
            cx={faucetX}
            y={topY}
            cz={faucetZ}
            rTop={2.4}
            rBot={2.7}
            h={2.2}
            material={mats.chrome}
            segs={22}
            castShadow={false}
          />
          <mesh
            position={[
              toWorldX(s, faucetX + 4.5),
              toWorldY(topY + 6.5),
              toWorldZ(s, faucetZ + 1.5),
            ]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(0.85), cm(0.85), cm(8), 12]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
          <CylCM
            structure={s}
            cx={faucetX + 1.5}
            y={topY + 2.2}
            cz={faucetZ + 1.3}
            rTop={0.8}
            rBot={0.8}
            h={4.6}
            material={mats.chrome}
            segs={12}
            castShadow={false}
          />

          {/* cooktop de embutir */}
          <RBoxCM
            structure={s}
            x={ctX}
            y={topY}
            z={ctZ}
            w={cooktop.widthX}
            h={cooktop.thickness}
            d={cooktop.depthY}
            radius={0.5}
            material={mats.screen}
          />
          {cooktop.burners.map((burner) => (
            <mesh
              key={burner.dx}
              position={[
                toWorldX(s, ctX + burner.dx),
                toWorldY(topY + cooktop.thickness + 0.06),
                toWorldZ(s, ctZ + cooktop.depthY / 2),
              ]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow={false}
            >
              <torusGeometry args={[cm(burner.radius), cm(0.16), 6, 32]} />
              <primitive object={mats.brushedSteel} attach="material" />
            </mesh>
          ))}
        </>
      );
    }

    case 'stool1':
    case 'stool2': {
      const cx = x + w / 2;
      const cz = y + d / 2;
      const r = w / 2;
      const seatY = meta.seatY as number;
      const seatThickness = meta.seatThickness as number;
      const legOffset = meta.legOffset as number;
      const legRadius = meta.legRadius as number;
      const legHeight = meta.legHeight as number;
      const ringY = meta.ringY as number;
      const ringRadius = meta.ringRadius as number;
      return (
        <>
          <CylCM
            structure={s}
            cx={cx}
            y={seatY}
            cz={cz}
            rTop={r}
            rBot={r - 0.7}
            h={seatThickness}
            material={mats.metalBlack}
            segs={36}
          />
          <mesh
            position={[toWorldX(s, cx), toWorldY(seatY + 0.1), toWorldZ(s, cz)]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow={false}
          >
            <torusGeometry args={[cm(r - 0.3), cm(0.35), 6, 36]} />
            <primitive object={mats.metalBlack} attach="material" />
          </mesh>
          {[
            [-legOffset, -legOffset],
            [legOffset, -legOffset],
            [-legOffset, legOffset],
            [legOffset, legOffset],
          ].map(([dx, dz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={cx + dx}
              y={0}
              cz={cz + dz}
              rTop={legRadius}
              rBot={legRadius - 0.25}
              h={legHeight}
              material={mats.metalBlack}
              segs={12}
            />
          ))}
          <mesh
            position={[toWorldX(s, cx), toWorldY(ringY), toWorldZ(s, cz)]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <torusGeometry args={[cm(ringRadius), cm(1.05), 8, 28]} />
            <primitive object={mats.metalBlack} attach="material" />
          </mesh>
        </>
      );
    }

    case 'sofa': {
      const legHeight = meta.legHeight as number;
      const baseY = meta.baseY as number;
      const baseHeight = meta.baseHeight as number;
      const backWidth = meta.backWidth as number;
      const backY = meta.backY as number;
      const backHeight = meta.backHeight as number;
      const armY = meta.armY as number;
      const armHeight = meta.armHeight as number;
      const armDepth = meta.armDepth as number;
      const cushionY = meta.cushionY as number;
      const cushionHeight = meta.cushionHeight as number;
      const segmentLength = (d - 12) / 3;

      return (
        <>
          {[
            [x + 13, y + 15],
            [x + 13, y + d - 15],
            [x + w - 16, y + 15],
            [x + w - 16, y + d - 15],
            [x + w / 2, y + d / 2],
          ].map(([px, pz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={px}
              y={0}
              cz={pz}
              rTop={2.2}
              rBot={1.7}
              h={legHeight}
              material={mats.woodWalnut}
              segs={14}
            />
          ))}
          <RBoxCM
            structure={s}
            x={x + 3}
            y={baseY}
            z={y + 2}
            w={w - 6}
            h={baseHeight}
            d={d - 4}
            radius={4}
            material={mats.fabricSofa}
          />
          <RBoxCM
            structure={s}
            x={x + w - backWidth - 1}
            y={backY}
            z={y + 9}
            w={backWidth}
            h={backHeight}
            d={d - 18}
            radius={5.5}
            material={mats.fabricSofa}
          />
          <RBoxCM
            structure={s}
            x={x + 2}
            y={armY}
            z={y + 1}
            w={w - 4}
            h={armHeight}
            d={armDepth}
            radius={5.5}
            material={mats.fabricSofa}
          />
          <RBoxCM
            structure={s}
            x={x + 2}
            y={armY}
            z={y + d - armDepth - 1}
            w={w - 4}
            h={armHeight}
            d={armDepth}
            radius={5.5}
            material={mats.fabricSofa}
          />
          {[0, 1, 2].map((index) => (
            <group key={index}>
              <RBoxCM
                structure={s}
                x={x + 3.5}
                y={cushionY}
                z={y + 15.5 + index * (segmentLength + 0.5)}
                w={w - 25}
                h={cushionHeight + 7}
                d={segmentLength - 1.2}
                radius={4.2}
                material={mats.fabricSofaCushion}
              />
              <RBoxCM
                structure={s}
                x={x + w - backWidth - 16.5}
                y={cushionY + 7}
                z={y + 17 + index * (segmentLength + 0.5)}
                w={16}
                h={31}
                d={segmentLength - 4.2}
                radius={5.6}
                material={mats.fabricSofaCushion}
              />
            </group>
          ))}
        </>
      );
    }

    case 'rollingTable': {
      const topY = meta.topY as number;
      const topThickness = meta.topThickness as number;
      const legHeight = meta.legHeight as number;
      return (
        <>
          <RBoxCM
            structure={s}
            x={x}
            y={topY}
            z={y}
            w={w}
            h={topThickness}
            d={d}
            radius={1.8}
            material={mats.woodOakH}
          />
          {[x + 6.5, x + w - 8.5].map((lx) => (
            <BoxCM
              key={lx}
              structure={s}
              x={lx}
              y={66.4}
              z={y + 12}
              w={2.2}
              h={4.2}
              d={d - 24}
              material={mats.metalBlack}
            />
          ))}
          <BoxCM
            structure={s}
            x={x + 8.5}
            y={66.6}
            z={y + 20}
            w={w - 17}
            h={3.2}
            d={2.2}
            material={mats.metalBlack}
          />
          <BoxCM
            structure={s}
            x={x + 8.5}
            y={66.6}
            z={y + d - 22}
            w={w - 17}
            h={3.2}
            d={2.2}
            material={mats.metalBlack}
          />
          {[
            [x + 7.5, y + 12],
            [x + w - 7.5, y + 12],
            [x + 7.5, y + d - 12],
            [x + w - 7.5, y + d - 12],
          ].map(([lx, lz], index) => (
            <group key={index}>
              <BoxCM structure={s} x={lx - 1.6} y={8} z={lz - 1.6} w={3.2} h={legHeight - 8} d={3.2} material={mats.metalBlack} />
              <BoxCM structure={s} x={lx - 2.2} y={3} z={lz - 2} w={4.4} h={6} d={4} material={mats.metalDark} castShadow={false} />
            </group>
          ))}
          {[
            [x + 7.5, y + 8],
            [x + w - 7.5, y + 8],
            [x + 7.5, y + d - 8],
            [x + w - 7.5, y + d - 8],
          ].map(([wx, wz], index) => (
            <group key={index}>
              <mesh
                position={[toWorldX(s, wx), toWorldY(3.2), toWorldZ(s, wz)]}
                rotation={[0, 0, Math.PI / 2]}
                castShadow
              >
                <cylinderGeometry args={[cm(3), cm(3), cm(2.2), 22]} />
                <primitive object={mats.rubber} attach="material" />
              </mesh>
              <mesh
                position={[toWorldX(s, wx), toWorldY(3.2), toWorldZ(s, wz)]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[cm(1.35), cm(1.35), cm(2.5), 16]} />
                <primitive object={mats.chrome} attach="material" />
              </mesh>
            </group>
          ))}
        </>
      );
    }

    case 'bed': {
      const pillowWidth = (w - 26) / 2;
      const headZ = y + d;
      return (
        <>
          {[
            [x + 10, y + 12],
            [x + w - 10, y + 12],
            [x + 10, headZ - 12],
            [x + w - 10, headZ - 12],
          ].map(([lx, lz], index) => (
            <BoxCM
              key={index}
              structure={s}
              x={lx - 2.4}
              y={0}
              z={lz - 2.4}
              w={4.8}
              h={11}
              d={4.8}
              material={mats.woodWalnut}
              castShadow={false}
            />
          ))}
          <RBoxCM
            structure={s}
            x={x + 1}
            y={10}
            z={y + 1}
            w={w - 2}
            h={20}
            d={d - 3}
            radius={3}
            material={mats.woodOak}
          />
          <RBoxCM
            structure={s}
            x={x + 3}
            y={30}
            z={y + 3}
            w={w - 6}
            h={20}
            d={d - 8}
            radius={6}
            material={mats.fabricSheet}
          />
          <RBoxCM
            structure={s}
            x={x + 1.5}
            y={47}
            z={y + 1}
            w={w - 3}
            h={5}
            d={d - 68}
            radius={4}
            material={mats.fabricBedBlanket}
          />
          <RBoxCM
            structure={s}
            x={x + 0.4}
            y={33}
            z={y + 3}
            w={2.2}
            h={16}
            d={d - 72}
            radius={1}
            material={mats.fabricBedBlanket}
          />
          <RBoxCM
            structure={s}
            x={x + w - 2.6}
            y={33}
            z={y + 3}
            w={2.2}
            h={16}
            d={d - 72}
            radius={1}
            material={mats.fabricBedBlanket}
          />
          <RBoxCM
            structure={s}
            x={x + 1.4}
            y={33}
            z={y + 0.4}
            w={w - 2.8}
            h={17}
            d={2.4}
            radius={1}
            material={mats.fabricBedBlanket}
          />
          <mesh
            position={[toWorldX(s, x + w / 2), toWorldY(51.6), toWorldZ(s, y + d - 66.5)]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[cm(3), cm(3), cm(w - 5), 24]} />
            <primitive object={mats.fabricBedBlanket} attach="material" />
          </mesh>
          <mesh
            position={[toWorldX(s, x + w / 2), toWorldY(50.8), toWorldZ(s, y + d - 62)]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(1.6), cm(1.6), cm(w - 8), 20]} />
            <primitive object={mats.fabricPillowWhite} attach="material" />
          </mesh>
          {[0, 1].map((index) => (
            <RBoxCM
              key={index}
              structure={s}
              x={x + 8 + index * (pillowWidth + 10)}
              y={51.2}
              z={headZ - 45}
              w={pillowWidth}
              h={12}
              d={36}
              radius={5.5}
              material={mats.fabricPillowWhite}
            />
          ))}
        </>
      );
    }

    case 'nightstand': {
      const cx = x + w / 2;
      const topY = 53;
      return (
        <>
          {[
            [x + 3.5, y + 4.5],
            [x + w - 3.5, y + 4.5],
            [x + 3.5, y + d - 4.5],
            [x + w - 3.5, y + d - 4.5],
          ].map(([lx, lz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={lx}
              y={0}
              cz={lz}
              rTop={1.4}
              rBot={1.7}
              h={11}
              material={mats.woodWalnut}
              segs={12}
            />
          ))}
          <RBoxCM
            structure={s}
            x={x + 0.6}
            y={10}
            z={y + 0.6}
            w={w - 1.2}
            h={42}
            d={d - 1.2}
            radius={1.6}
            material={mats.woodOak}
          />
          <RBoxCM
            structure={s}
            x={x}
            y={topY - 2}
            z={y}
            w={w}
            h={3}
            d={d}
            radius={0.6}
            material={mats.woodWalnut}
          />
          <RBoxCM
            structure={s}
            x={x + 2.4}
            y={33}
            z={y - 0.9}
            w={w - 4.8}
            h={14}
            d={1.8}
            radius={0.6}
            material={mats.woodOakH}
          />
          <mesh
            position={[toWorldX(s, cx), toWorldY(40), toWorldZ(s, y - 2.4)]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(0.55), cm(0.55), cm(10), 12]} />
            <primitive object={mats.chrome} attach="material" />
          </mesh>
          <RBoxCM
            structure={s}
            x={x + 2.4}
            y={17}
            z={y - 0.9}
            w={w - 4.8}
            h={13}
            d={2.2}
            radius={0.8}
            material={mats.woven}
          />

          {/* luminária de mesa */}
          <CylCM
            structure={s}
            cx={cx - 1}
            y={topY + 1}
            cz={y + 13}
            rTop={3.6}
            rBot={4.6}
            h={10}
            material={mats.potWhite}
            segs={20}
          />
          <CylCM
            structure={s}
            cx={cx - 1}
            y={topY + 11}
            cz={y + 13}
            rTop={0.6}
            rBot={0.7}
            h={10}
            material={mats.chrome}
            segs={12}
          />
          <mesh
            position={[
              toWorldX(s, cx - 1),
              toWorldY(topY + 26),
              toWorldZ(s, y + 13),
            ]}
            castShadow={false}
          >
            <cylinderGeometry args={[cm(6.8), cm(10), cm(13), 26, 1, true]} />
            <primitive object={mats.fabricPillow} attach="material" />
          </mesh>
          <mesh
            position={[
              toWorldX(s, cx - 1),
              toWorldY(topY + 20.8),
              toWorldZ(s, y + 13),
            ]}
            castShadow={false}
          >
            <sphereGeometry args={[cm(2.5), 14, 10]} />
            <primitive object={mats.bulbWarm} attach="material" />
          </mesh>
        </>
      );
    }

    case 'wardrobe': {
      const handleY = meta.handleY as number;
      const seamH = meta.seamHeight as number;
      return (
        <>
          <BoxCM
            structure={s}
            x={x + 4}
            y={0}
            z={y + 2}
            w={w - 8}
            h={6}
            d={d - 4}
            material={mats.woodDark}
            castShadow={false}
          />
          <RBoxCM
            structure={s}
            x={x + 0.5}
            y={5}
            z={y + 0.5}
            w={w - 1}
            h={item.heightCm - 5}
            d={d - 1}
            radius={1.3}
            material={mats.woodOak}
          />
          <RBoxCM
            structure={s}
            x={x + 2.5}
            y={7}
            z={y - 1.3}
            w={w / 2 - 3.5}
            h={seamH - 4}
            d={2}
            radius={0.8}
            material={mats.woodOak}
          />
          <RBoxCM
            structure={s}
            x={x + w / 2 + 1}
            y={7}
            z={y - 1.3}
            w={w / 2 - 3.5}
            h={seamH - 4}
            d={2}
            radius={0.8}
            material={mats.woodOak}
          />
          <RBoxCM
            structure={s}
            x={x}
            y={item.heightCm - 3}
            z={y - 1.2}
            w={w}
            h={3.6}
            d={d + 0.6}
            radius={0.8}
            material={mats.woodOakH}
          />
          {[x + w / 2 - 4.2, x + w / 2 + 4.2].map((hx) => (
            <group key={hx}>
              <mesh
                position={[toWorldX(s, hx), toWorldY(handleY + 17), toWorldZ(s, y - 3.5)]}
                castShadow={false}
              >
                <cylinderGeometry args={[cm(0.65), cm(0.65), cm(34), 12]} />
                <primitive object={mats.brushedSteel} attach="material" />
              </mesh>
              {[handleY + 2.5, handleY + 31.5].map((hy) => (
                <BoxCM
                  key={hy}
                  structure={s}
                  x={hx - 0.7}
                  y={hy}
                  z={y - 3.5}
                  w={1.4}
                  h={1.4}
                  d={2.8}
                  material={mats.brushedSteel}
                  castShadow={false}
                />
              ))}
            </group>
          ))}
        </>
      );
    }

    case 'laundryBasket': {
      const cx = x + w / 2;
      const cz = y + d / 2;
      return (
        <>
          <CylCM
            structure={s}
            cx={cx}
            y={0}
            cz={cz}
            rTop={r17(w)}
            rBot={r14(w)}
            h={53}
            material={mats.woven}
            segs={30}
          />
          <mesh
            position={[toWorldX(s, cx), toWorldY(54), toWorldZ(s, cz)]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
          >
            <torusGeometry args={[cm(w / 2 - 0.6), cm(1.3), 8, 32]} />
            <primitive object={mats.woven} attach="material" />
          </mesh>
          <mesh
            position={[toWorldX(s, cx), toWorldY(56), toWorldZ(s, cz)]}
            scale={[1, 0.55, 0.82]}
            castShadow
          >
            <sphereGeometry args={[cm(w / 2 - 4), 20, 12]} />
            <primitive object={mats.fabricPillowWhite} attach="material" />
          </mesh>
          <RBoxCM
            structure={s}
            x={x + 4}
            y={49}
            z={y + 10}
            w={w - 8}
            h={11}
            d={d - 16}
            radius={4.5}
            material={mats.fabricPillow}
          />
        </>
      );
    }

    case 'desk': {
      const legRadius = meta.legRadius as number;
      const legHeight = meta.legHeight as number;
      const topY = meta.topY as number;
      const topThickness = meta.topThickness as number;
      const legInset = meta.legInset as number;
      const cornerRadius = meta.cornerRadius as number;
      return (
        <>
          <RBoxCM
            structure={s}
            x={x}
            y={topY}
            z={y}
            w={w}
            h={topThickness}
            d={d}
            radius={cornerRadius}
            material={mats.woodOakH}
          />
          {[
            [x + legInset, y + legInset],
            [x + w - legInset, y + legInset],
            [x + legInset, y + d - legInset],
            [x + w - legInset, y + d - legInset],
          ].map(([px, pz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={px}
              y={0}
              cz={pz}
              rTop={legRadius}
              rBot={legRadius - 0.2}
              h={legHeight}
              material={mats.metalBlack}
              segs={14}
            />
          ))}
          {/* notebook */}
          <RBoxCM
            structure={s}
            x={x + 34}
            y={topY + topThickness - 0.2}
            z={y + 16}
            w={38}
            h={1.3}
            d={25}
            radius={0.6}
            material={mats.brushedSteel}
          />
          <RBoxCM
            structure={s}
            x={x + 42}
            y={topY + topThickness + 1.1}
            z={y + 19}
            w={22}
            h={0.15}
            d={11}
            radius={0.05}
            material={mats.inox}
            castShadow={false}
          />
          <group
            position={[
              toWorldX(s, x + 53),
              toWorldY(topY + topThickness + 11.4),
              toWorldZ(s, y + 17.5),
            ]}
            rotation={[-0.24, 0, 0]}
          >
            <RoundedBox
              args={[cm(36), cm(22), cm(1.2)]}
              radius={cm(0.6)}
              smoothness={3}
              castShadow
            >
              <primitive object={mats.metalBlack} attach="material" />
            </RoundedBox>
            <mesh position={[0, 0, cm(0.64)]}>
              <planeGeometry args={[cm(34), cm(20)]} />
              <primitive object={mats.screen} attach="material" />
            </mesh>
          </group>
          {/* caneca e livros */}
          <CylCM
            structure={s}
            cx={x + 16}
            y={topY + topThickness}
            cz={y + 28}
            rTop={3.6}
            rBot={3.2}
            h={9}
            material={mats.potWhite}
            segs={20}
          />
          <RBoxCM
            structure={s}
            x={x + 80}
            y={topY + topThickness}
            z={y + 25}
            w={18}
            h={2.6}
            d={13}
            radius={0.4}
            material={mats.fabricPillow}
          />
          <RBoxCM
            structure={s}
            x={x + 81.2}
            y={topY + topThickness + 2.6}
            z={y + 26}
            w={16}
            h={2.2}
            d={11.5}
            radius={0.4}
            material={mats.fabricBlanket}
          />
        </>
      );
    }

    case 'deskChair': {
      const cx = x + w / 2;
      const cz = y + d / 2;
      const pistonY = meta.pistonY as number;
      const pistonHeight = meta.pistonHeight as number;
      const starRadius = meta.starRadius as number;
      const starLegLength = meta.starLegLength as number;
      const seatY = meta.seatY as number;
      const seatWidth = meta.seatWidth as number;
      const seatHeight = meta.seatHeight as number;
      const seatDepth = meta.seatDepth as number;
      const backY = meta.backY as number;
      const backWidth = meta.backWidth as number;
      const backHeight = meta.backHeight as number;
      const backOffsetZ = meta.backOffsetZ as number;
      return (
        <>
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = (index * Math.PI * 2) / 5 + 0.25;
            const px = cx + Math.cos(angle) * starRadius;
            const pz = cz + Math.sin(angle) * starRadius;
            const wx = cx + Math.cos(angle) * (starRadius + 12);
            const wz = cz + Math.sin(angle) * (starRadius + 12);
            return (
              <group key={index}>
                <mesh
                  position={[
                    toWorldX(s, px),
                    toWorldY(5.2),
                    toWorldZ(s, pz),
                  ]}
                  rotation={[0, -angle, 0]}
                  castShadow
                >
                  <boxGeometry args={[cm(starLegLength), cm(3), cm(3.4)]} />
                  <primitive object={mats.metalBlack} attach="material" />
                </mesh>
                <mesh
                  position={[
                    toWorldX(s, wx),
                    toWorldY(3.2),
                    toWorldZ(s, wz),
                  ]}
                  castShadow
                >
                  <sphereGeometry args={[cm(2.8), 12, 10]} />
                  <primitive object={mats.rubber} attach="material" />
                </mesh>
              </group>
            );
          })}
          <CylCM
            structure={s}
            cx={cx}
            y={pistonY + 4}
            cz={cz}
            rTop={2.7}
            rBot={3.1}
            h={pistonHeight}
            material={mats.chrome}
            segs={18}
          />
          <CylCM
            structure={s}
            cx={cx}
            y={pistonY + 2}
            cz={cz}
            rTop={3.8}
            rBot={4}
            h={9}
            material={mats.blackPlastic}
            segs={20}
          />
          <RBoxCM
            structure={s}
            x={cx - seatWidth / 2}
            y={seatY - 2}
            z={cz - seatDepth / 2}
            w={seatWidth}
            h={seatHeight + 3}
            d={seatDepth}
            radius={3.8}
            material={mats.fabricPillowWhite}
          />
          <RBoxCM
            structure={s}
            x={cx - backWidth / 2}
            y={backY + 2}
            z={cz + backOffsetZ - 1}
            w={backWidth}
            h={backHeight - 4}
            d={8}
            radius={4}
            material={mats.fabricPillowWhite}
          />
          <RBoxCM
            structure={s}
            x={cx - backWidth / 2 - 0.6}
            y={backY + 6}
            z={cz + backOffsetZ + 6}
            w={backWidth + 1.2}
            h={backHeight - 12}
            d={2.2}
            radius={1}
            material={mats.blackPlastic}
          />
          <BoxCM
            structure={s}
            x={cx - 3}
            y={seatY - 20}
            z={cz + 8}
            w={6}
            h={22}
            d={3}
            material={mats.blackPlastic}
            castShadow={false}
          />
        </>
      );
    }

    case 'tv': {
      const screenY = meta.screenY as number;
      const screenH = meta.screenHeight as number;
      return (
        <>
          <BoxCM
            structure={s}
            x={x + w / 2 - 16}
            y={item.elevationCm + 18}
            z={0.4}
            w={32}
            h={28}
            d={2.2}
            material={mats.metalBlack}
            castShadow={false}
          />
          <RBoxCM
            structure={s}
            x={x}
            y={item.elevationCm}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            radius={1.1}
            material={mats.metalBlack}
          />
          <BoxCM
            structure={s}
            x={x + 2.2}
            y={screenY}
            z={y + d + 0.02}
            w={w - 4.4}
            h={screenH}
            d={0.25}
            material={mats.screen}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + w - 14}
            y={item.elevationCm + 1.3}
            z={y + d + 0.3}
            w={1.2}
            h={0.6}
            d={0.4}
            material={mats.bulbWarm}
            castShadow={false}
          />
        </>
      );
    }

    default:
      return (
        <BoxCM
          structure={s}
          x={x}
          y={item.elevationCm}
          z={y}
          w={w}
          h={item.heightCm}
          d={d}
          material={mats.whitePlastic}
        />
      );
  }
}

function r17(w: number): number {
  return w / 2;
}

function r14(w: number): number {
  return w / 2 - 3;
}

export function Furniture3D({ layout }: Furniture3DProps) {
  const s = layout.structure;
  const materials = useMemo(() => getSceneMaterials(s), [s]);

  return (
    <group>
      {layout.furniture.map((item) => (
        <group key={item.id}>
          {renderItem(item, s, materials)}
        </group>
      ))}
    </group>
  );
}
