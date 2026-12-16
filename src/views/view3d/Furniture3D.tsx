import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type {
  DerivedStructure,
  ResolvedFurniture,
  ResolvedLayout,
} from '../../core/types';
import { cm, toWorldX, toWorldY, toWorldZ } from './coords';
import { BoxCM } from './Walls3D';

interface Furniture3DProps {
  layout: ResolvedLayout;
  selectedId: string | null;
  onSelect: (id: string) => void;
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
}

function CylCM({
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
}: CylCMProps) {
  return (
    <mesh
      position={[toWorldX(s, cx), toWorldY(y + h / 2), toWorldZ(s, cz)]}
      castShadow={castShadow}
      receiveShadow
    >
      <cylinderGeometry args={[cm(rTop), cm(rBot), cm(h), segs]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function createMaterials() {
  return {
    woodLight: new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.6 }),
    woodWarm: new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.6 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x7f5539, roughness: 0.65 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }),
    granite: new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.3,
      metalness: 0.15,
    }),
    metalDark: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.7,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.15,
      metalness: 0.9,
    }),
    inox: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.3,
      metalness: 0.6,
    }),
    sofaFabric: new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.9 }),
    sofaCushion: new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.9 }),
    yellowTable: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 }),
    bedSheet: new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.85 }),
    bedBlanket: new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.9 }),
    deskBlue: new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.45 }),
    glassBox: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
      metalness: 0.1,
    }),
    basket: new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.85 }),
    screen: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.6,
    }),
  };
}

type Materials = ReturnType<typeof createMaterials>;

function DeskMesh({
  item,
  structure: s,
  material,
}: {
  item: ResolvedFurniture;
  structure: DerivedStructure;
  material: THREE.Material;
}) {
  const meta = item.meta as {
    mainWidth: number;
    mainDepth: number;
    extWidth: number;
    extDepth: number;
    rMain: number;
    rExt: number;
    topY: number;
    topThickness: number;
  };

  const geometry = useMemo(() => {
    const mainX = item.x + item.width - meta.mainWidth;
    const extX = item.x;
    const xEnd = item.x + item.width;
    const y0 = item.y;
    const mainBottom = y0 + meta.mainDepth;
    const extDepth = meta.extDepth;
    const shape = new THREE.Shape();

    shape.moveTo(cm(extX), -cm(y0));
    shape.lineTo(cm(xEnd), -cm(y0));
    shape.lineTo(cm(xEnd), -cm(mainBottom));
    shape.lineTo(cm(mainX + meta.rMain), -cm(mainBottom));
    shape.quadraticCurveTo(
      cm(mainX),
      -cm(mainBottom),
      cm(mainX),
      -cm(mainBottom - meta.rMain),
    );
    shape.lineTo(cm(mainX), -cm(y0 + extDepth));
    shape.lineTo(cm(extX + meta.rExt), -cm(y0 + extDepth));
    shape.quadraticCurveTo(
      cm(extX),
      -cm(y0 + extDepth),
      cm(extX),
      -cm(y0 + extDepth - meta.rExt),
    );
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: cm(meta.topThickness),
      bevelEnabled: false,
    });
  }, [item.x, item.y, item.width, meta]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[toWorldX(s, 0), cm(meta.topY), toWorldZ(s, 0)]}
      castShadow
      receiveShadow
    />
  );
}

function SelectionEdges({
  item,
  structure: s,
}: {
  item: ResolvedFurniture;
  structure: DerivedStructure;
}) {
  const geometry = useMemo(() => {
    const box = new THREE.BoxGeometry(
      cm(item.width + 4),
      cm(item.heightCm + 4),
      cm(item.depth + 4),
    );
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [item.width, item.heightCm, item.depth]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <lineSegments
      geometry={geometry}
      position={[
        toWorldX(s, item.x + item.width / 2),
        toWorldY(item.elevationCm + item.heightCm / 2),
        toWorldZ(s, item.y + item.depth / 2),
      ]}
    >
      <lineBasicMaterial color="#38bdf8" depthTest={false} transparent />
    </lineSegments>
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
    case 'bathBox':
      return (
        <>
          <BoxCM
            structure={s}
            x={x + 2}
            y={0}
            z={y + d - 1}
            w={w - 4}
            h={195}
            d={2}
            material={mats.glassBox}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x + 2}
            y={194}
            z={y + d - 1.5}
            w={w - 4}
            h={3}
            d={3}
            material={mats.chrome}
            castShadow={false}
          />
          <BoxCM
            structure={s}
            x={x}
            y={200}
            z={y + d / 2 - 2}
            w={22}
            h={3}
            d={3}
            material={mats.chrome}
          />
          <CylCM
            structure={s}
            cx={x + 22}
            y={194}
            cz={y + d / 2}
            rTop={8}
            rBot={9}
            h={5}
            material={mats.white}
          />
        </>
      );

    case 'toilet':
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={35}
            z={y}
            w={meta.tankWidth as number}
            h={meta.tankHeight as number}
            d={d}
            material={mats.white}
          />
          <CylCM
            structure={s}
            cx={x + 30}
            y={0}
            cz={y + d / 2}
            rTop={meta.bowlTopRadius as number}
            rBot={meta.bowlBottomRadius as number}
            h={meta.bowlHeight as number}
            material={mats.white}
          />
          <CylCM
            structure={s}
            cx={x + 32}
            y={meta.bowlHeight as number}
            cz={y + d / 2}
            rTop={meta.bowlTopRadius as number}
            rBot={meta.bowlTopRadius as number}
            h={meta.seatHeight as number}
            material={mats.inox}
          />
        </>
      );

    case 'bathSink': {
      const basin = meta.basin as {
        x: number;
        y: number;
        width: number;
        height: number;
        depth: number;
      };
      const mirror = meta.mirror as {
        offsetFromWall: number;
        y: number;
        width: number;
        height: number;
        depthInset: number;
      };
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={15}
            z={y}
            w={w}
            h={meta.cabinetHeight as number}
            d={d}
            material={mats.woodLight}
          />
          <BoxCM
            structure={s}
            x={x - 1}
            y={83}
            z={y - 1}
            w={w + 2}
            h={meta.counterThickness as number}
            d={d + 2}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={x + basin.x}
            y={87}
            z={y + basin.y}
            w={basin.width}
            h={basin.height}
            d={basin.depth}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={s.xBathEnd - mirror.offsetFromWall}
            y={mirror.y}
            z={y + mirror.depthInset}
            w={mirror.width}
            h={mirror.height}
            d={d - mirror.depthInset * 2}
            material={mats.chrome}
            castShadow={false}
          />
        </>
      );
    }

    case 'shoeRack':
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            material={mats.woodWarm}
          />
          <BoxCM
            structure={s}
            x={x - 1}
            y={item.heightCm}
            z={y - 1}
            w={w + 2}
            h={3}
            d={d + 2}
            material={mats.woodDark}
          />
        </>
      );

    case 'fridge':
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            material={mats.inox}
          />
          <BoxCM
            structure={s}
            x={x + w}
            y={meta.freezerDividerY as number}
            z={y + 1}
            w={1}
            h={2}
            d={d - 2}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={x + w + 1}
            y={meta.handleTopY as number}
            z={y + 6}
            w={2.5}
            h={meta.handleTopHeight as number}
            d={3}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={x + w + 1}
            y={meta.handleBottomY as number}
            z={y + 6}
            w={2.5}
            h={meta.handleBottomHeight as number}
            d={3}
            material={mats.metalDark}
          />
        </>
      );

    case 'washer':
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={x + w}
            y={meta.panelY as number}
            z={y + 2}
            w={1.5}
            h={meta.panelHeight as number}
            d={d - 4}
            material={mats.metalDark}
          />
          <mesh
            position={[
              toWorldX(s, x + w + 1),
              toWorldY(meta.doorY as number),
              toWorldZ(s, y + d / 2),
            ]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry
              args={[
                cm(meta.doorRadius as number),
                cm(meta.doorRadius as number),
                cm(meta.doorThickness as number),
                28,
              ]}
            />
            <primitive object={mats.metalDark} attach="material" />
          </mesh>
        </>
      );

    case 'cooktopCounter': {
      const cooktop = meta.cooktop as {
        insetX: number;
        insetY: number;
        widthX: number;
        depthY: number;
        thickness: number;
        baseHeight: number;
        burnerBaseHeight: number;
        burnerHeight: number;
        burners: Array<{ dx: number; radius: number }>;
      };
      const ctX = x + cooktop.insetX;
      const ctZ = y + cooktop.insetY;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={meta.counterHeight as number}
            d={d}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={x}
            y={meta.counterHeight as number}
            z={y}
            w={w}
            h={meta.countertopThickness as number}
            d={d}
            material={mats.granite}
          />
          <BoxCM
            structure={s}
            x={ctX}
            y={cooktop.baseHeight}
            z={ctZ}
            w={cooktop.widthX}
            h={cooktop.thickness}
            d={cooktop.depthY}
            material={mats.metalDark}
          />
          {cooktop.burners.map((burner) => (
            <CylCM
              key={burner.dx}
              structure={s}
              cx={ctX + burner.dx}
              y={cooktop.burnerBaseHeight}
              cz={ctZ + cooktop.depthY / 2}
              rTop={burner.radius}
              rBot={burner.radius}
              h={cooktop.burnerHeight}
              material={mats.chrome}
            />
          ))}
        </>
      );
    }

    case 'island': {
      const sink = meta.sink as {
        offsetX: number;
        offsetY: number;
        radius: number;
        innerRadius: number;
        rimHeight: number;
        innerHeight: number;
        faucet: {
          offsetY: number;
          radiusTop: number;
          radiusBottom: number;
          height: number;
        };
        spout: {
          offsetX: number;
          offsetY: number;
          widthX: number;
          height: number;
          depthY: number;
        };
      };
      const baseInset = meta.baseInset as number;
      const baseHeight = meta.baseHeight as number;
      const topThickness = meta.topThickness as number;
      const cx = x + sink.offsetX;
      const cz = y + sink.offsetY;
      const rimY = baseHeight + topThickness - 0.5;
      const innerY = baseHeight + topThickness + 0.2;
      const faucetY = baseHeight + topThickness;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w - baseInset}
            h={baseHeight}
            d={d}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={x}
            y={baseHeight}
            z={y}
            w={w}
            h={topThickness}
            d={d}
            material={mats.granite}
          />
          <CylCM
            structure={s}
            cx={cx}
            y={rimY}
            cz={cz}
            rTop={sink.radius}
            rBot={sink.radius - 2}
            h={sink.rimHeight}
            material={mats.inox}
          />
          <CylCM
            structure={s}
            cx={cx}
            y={innerY}
            cz={cz}
            rTop={sink.innerRadius}
            rBot={sink.innerRadius}
            h={sink.innerHeight}
            material={mats.metalDark}
          />
          <CylCM
            structure={s}
            cx={cx}
            y={faucetY}
            cz={y + sink.faucet.offsetY}
            rTop={sink.faucet.radiusTop}
            rBot={sink.faucet.radiusBottom}
            h={sink.faucet.height}
            material={mats.chrome}
          />
          <BoxCM
            structure={s}
            x={x + sink.spout.offsetX}
            y={faucetY + sink.faucet.height - 2}
            z={y + sink.spout.offsetY}
            w={sink.spout.widthX}
            h={sink.spout.height}
            d={sink.spout.depthY}
            material={mats.chrome}
          />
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
      const ringTube = meta.ringTube as number;
      return (
        <>
          <CylCM
            structure={s}
            cx={cx}
            y={seatY}
            cz={cz}
            rTop={r}
            rBot={r}
            h={seatThickness}
            material={mats.woodWarm}
          />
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
              rBot={legRadius}
              h={legHeight}
              material={mats.metalDark}
              segs={10}
            />
          ))}
          <mesh
            position={[toWorldX(s, cx), toWorldY(ringY), toWorldZ(s, cz)]}
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <torusGeometry
              args={[cm(ringRadius), cm(ringTube), 8, 20]}
            />
            <primitive object={mats.metalDark} attach="material" />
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
      const cushionInset = meta.cushionInset as number;
      const segmentLength = (d - cushionInset) / 3;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={baseY}
            z={y}
            w={w}
            h={baseHeight}
            d={d}
            material={mats.sofaFabric}
          />
          {[
            [x + 8, y + 8],
            [x + w - 8, y + 8],
            [x + 8, y + d - 8],
            [x + w - 8, y + d - 8],
          ].map(([px, pz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={px}
              y={0}
              cz={pz}
              rTop={2.5}
              rBot={2}
              h={legHeight}
              material={mats.woodDark}
              segs={10}
            />
          ))}
          <BoxCM
            structure={s}
            x={x + w - backWidth}
            y={backY}
            z={y + 12}
            w={backWidth}
            h={backHeight}
            d={d - 24}
            material={mats.sofaCushion}
          />
          <BoxCM
            structure={s}
            x={x}
            y={armY}
            z={y}
            w={w}
            h={armHeight}
            d={armDepth}
            material={mats.sofaFabric}
          />
          <BoxCM
            structure={s}
            x={x}
            y={armY}
            z={y + d - armDepth}
            w={w}
            h={armHeight}
            d={armDepth}
            material={mats.sofaFabric}
          />
          {[0, 1, 2].map((index) => (
            <BoxCM
              key={index}
              structure={s}
              x={x + 3}
              y={cushionY}
              z={y + 15 + index * (segmentLength + 1)}
              w={w - 22}
              h={cushionHeight}
              d={segmentLength - 1}
              material={mats.sofaCushion}
            />
          ))}
        </>
      );
    }

    case 'rollingTable': {
      const topY = meta.topY as number;
      const topThickness = meta.topThickness as number;
      const stringerY = meta.stringerY as number;
      const stringerHeight = meta.stringerHeight as number;
      const legHeight = meta.legHeight as number;
      const legSize = meta.legSize as number;
      const crossbarHeight = meta.crossbarHeight as number;
      const wheelRadius = meta.wheelRadius as number;
      const wheelHeight = meta.wheelHeight as number;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={topY}
            z={y}
            w={w}
            h={topThickness}
            d={d}
            material={mats.yellowTable}
          />
          <BoxCM
            structure={s}
            x={x + w / 2 - 2}
            y={stringerY}
            z={y + 3}
            w={4}
            h={stringerHeight}
            d={d - 6}
            material={mats.metalDark}
          />
          {[y + 2, y + d - 5].map((pz, index) => (
            <group key={index}>
              <BoxCM
                structure={s}
                x={x + 4}
                y={6}
                z={pz}
                w={legSize}
                h={legHeight}
                d={3}
                material={mats.metalDark}
              />
              <BoxCM
                structure={s}
                x={x + w - 7.5}
                y={6}
                z={pz}
                w={legSize}
                h={legHeight}
                d={3}
                material={mats.metalDark}
              />
              <BoxCM
                structure={s}
                x={x + 4}
                y={6}
                z={pz}
                w={w - 8}
                h={crossbarHeight}
                d={3}
                material={mats.metalDark}
              />
              <CylCM
                structure={s}
                cx={x + 6}
                y={0}
                cz={pz + 1.5}
                rTop={wheelRadius}
                rBot={wheelRadius}
                h={wheelHeight}
                material={mats.metalDark}
                segs={12}
              />
              <CylCM
                structure={s}
                cx={x + w - 6}
                y={0}
                cz={pz + 1.5}
                rTop={wheelRadius}
                rBot={wheelRadius}
                h={wheelHeight}
                material={mats.metalDark}
                segs={12}
              />
            </group>
          ))}
        </>
      );
    }

    case 'bed': {
      const pillowWidth = (w - 24) / 2;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={30}
            d={d}
            material={mats.woodLight}
          />
          <BoxCM
            structure={s}
            x={x + 2}
            y={30}
            z={y + 2}
            w={w - 4}
            h={22}
            d={d - 4}
            material={mats.bedSheet}
          />
          <BoxCM
            structure={s}
            x={x + 1}
            y={34}
            z={y + 1}
            w={w - 2}
            h={19}
            d={d - 55}
            material={mats.bedBlanket}
          />
          <BoxCM
            structure={s}
            x={x + 8}
            y={52}
            z={y + d - 38}
            w={pillowWidth}
            h={12}
            d={30}
            material={mats.white}
          />
          <BoxCM
            structure={s}
            x={x + 16 + pillowWidth}
            y={52}
            z={y + d - 38}
            w={pillowWidth}
            h={12}
            d={30}
            material={mats.white}
          />
        </>
      );
    }

    case 'nightstand':
      return (
        <BoxCM
          structure={s}
          x={x}
          y={0}
          z={y}
          w={w}
          h={item.heightCm}
          d={d}
          material={mats.woodWarm}
        />
      );

    case 'wardrobe': {
      const seamWidth = meta.doorSeamWidth as number;
      const seamY = meta.seamY as number;
      const seamHeight = meta.seamHeight as number;
      const handleWidth = meta.handleWidth as number;
      const handleHeight = meta.handleHeight as number;
      const handleOffset = meta.handleOffset as number;
      const handleY = meta.handleY as number;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={0}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            material={mats.woodLight}
          />
          <BoxCM
            structure={s}
            x={x + w / 2 - 0.5}
            y={seamY}
            z={y - 0.5}
            w={seamWidth}
            h={seamHeight}
            d={1}
            material={mats.woodDark}
          />
          <BoxCM
            structure={s}
            x={x + w / 2 - handleOffset}
            y={handleY}
            z={y - 2}
            w={handleWidth}
            h={handleHeight}
            d={2}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={x + w / 2 + handleOffset - handleWidth}
            y={handleY}
            z={y - 2}
            w={handleWidth}
            h={handleHeight}
            d={2}
            material={mats.metalDark}
          />
        </>
      );
    }

    case 'laundryBasket':
      return (
        <BoxCM
          structure={s}
          x={x}
          y={0}
          z={y}
          w={w}
          h={item.heightCm}
          d={d}
          material={mats.basket}
        />
      );

    case 'desk': {
      const mainWidth = meta.mainWidth as number;
      const mainDepth = meta.mainDepth as number;
      const extWidth = meta.extWidth as number;
      const extDepth = meta.extDepth as number;
      const legRadius = meta.legRadius as number;
      const legHeight = meta.legHeight as number;
      const legInset = meta.legInset as number;
      const extLegInsetY = meta.extLegInsetY as number;
      return (
        <>
          <DeskMesh item={item} structure={s} material={mats.deskBlue} />
          {[
            [x + legInset, y + legInset],
            [x + legInset, y + extDepth - extLegInsetY],
            [x + w - legInset, y + legInset],
            [x + w - legInset, y + mainDepth - legInset],
          ].map(([px, pz], index) => (
            <CylCM
              key={index}
              structure={s}
              cx={px}
              y={0}
              cz={pz}
              rTop={legRadius}
              rBot={legRadius}
              h={legHeight}
              material={mats.metalDark}
              segs={10}
            />
          ))}
          <BoxCM
            structure={s}
            x={x + extWidth + 34}
            y={(meta.topY as number) + (meta.topThickness as number)}
            z={y + 18}
            w={32}
            h={1.2}
            d={22}
            material={mats.inox}
          />
          {(() => {
            const mainX = x + w - mainWidth;
            return (
              <mesh
                position={[
                  toWorldX(s, mainX + 50),
                  toWorldY(85),
                  toWorldZ(s, y + 16),
                ]}
                rotation={[-0.18, 0, 0]}
                castShadow
              >
                <boxGeometry args={[cm(32), cm(21), cm(1)]} />
                <primitive object={mats.metalDark} attach="material" />
              </mesh>
            );
          })()}
        </>
      );
    }

    case 'deskChair': {
      const cx = x + w / 2;
      const cz = y + d / 2;
      const pistonY = meta.pistonY as number;
      const pistonRadius = meta.pistonRadius as number;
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
      const backDepth = meta.backDepth as number;
      const backOffsetZ = meta.backOffsetZ as number;
      return (
        <>
          <CylCM
            structure={s}
            cx={cx}
            y={pistonY}
            cz={cz}
            rTop={pistonRadius}
            rBot={pistonRadius}
            h={pistonHeight}
            material={mats.metalDark}
            segs={12}
          />
          {[0, 1, 2, 3, 4].map((index) => {
            const angle = (index * Math.PI * 2) / 5;
            return (
              <mesh
                key={index}
                position={[
                  toWorldX(s, cx + Math.cos(angle) * starRadius),
                  toWorldY(5),
                  toWorldZ(s, cz + Math.sin(angle) * starRadius),
                ]}
                rotation={[0, -angle, 0]}
                castShadow
              >
                <boxGeometry
                  args={[cm(starLegLength), cm(2.5), cm(3)]}
                />
                <primitive object={mats.metalDark} attach="material" />
              </mesh>
            );
          })}
          <BoxCM
            structure={s}
            x={cx - seatWidth / 2}
            y={seatY}
            z={cz - seatDepth / 2}
            w={seatWidth}
            h={seatHeight}
            d={seatDepth}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={cx - backWidth / 2}
            y={backY}
            z={cz + backOffsetZ}
            w={backWidth}
            h={backHeight}
            d={backDepth}
            material={mats.metalDark}
          />
        </>
      );
    }

    case 'tv': {
      const screenY = meta.screenY as number;
      const screenHeight = meta.screenHeight as number;
      const screenThickness = meta.screenThickness as number;
      return (
        <>
          <BoxCM
            structure={s}
            x={x}
            y={item.elevationCm}
            z={y}
            w={w}
            h={item.heightCm}
            d={d}
            material={mats.metalDark}
          />
          <BoxCM
            structure={s}
            x={x + 2}
            y={screenY}
            z={y + d}
            w={w - 4}
            h={screenHeight}
            d={screenThickness}
            material={mats.screen}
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
          material={mats.white}
        />
      );
  }
}

export function Furniture3D({
  layout,
  selectedId,
  onSelect,
}: Furniture3DProps) {
  const materials = useMemo(() => createMaterials(), []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((material) => material.dispose());
    };
  }, [materials]);

  return (
    <group>
      {layout.furniture.map((item) => {
        const isSelected = item.id === selectedId;
        return (
          <group
            key={item.id}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(item.id);
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {renderItem(item, layout.structure, materials)}
            {isSelected ? (
              <SelectionEdges item={item} structure={layout.structure} />
            ) : null}
          </group>
        );
      })}
    </group>
  );
}
