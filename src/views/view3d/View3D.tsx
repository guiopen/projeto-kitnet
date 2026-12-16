import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { ResolvedLayout, WallMode } from '../../core/types';
import {
  cameraPresets,
  cameraPositionFor,
  defaultPreset,
  type CameraPreset,
  type CameraPresetId,
} from '../../data/cameraPresets';
import { CameraToolbar } from '../../components/CameraToolbar';
import { Floor3D } from './Floor3D';
import { Walls3D } from './Walls3D';
import { Furniture3D } from './Furniture3D';

interface View3DProps {
  layout: ResolvedLayout;
  selectedId: string | null;
  onSelect: (id: string) => void;
  wallMode: WallMode;
  onToggleWalls: () => void;
}

function CameraRig({
  preset,
  trigger,
}: {
  preset: CameraPreset;
  trigger: number;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animating = useRef(true);
  const initialized = useRef(false);

  const aspect = size.width / Math.max(size.height, 1);
  const fitScale =
    preset.id === 'geral' || preset.id === 'topo'
      ? Math.min(1.85, Math.max(1, 1.45 / aspect))
      : 1;

  const desiredPosition = useMemo(
    () =>
      new THREE.Vector3(
        ...cameraPositionFor({
          ...preset,
          radius: Math.min(preset.radius * fitScale, 18),
        }),
      ),
    [preset, fitScale],
  );
  const desiredTarget = useMemo(
    () => new THREE.Vector3(...preset.target),
    [preset],
  );

  useEffect(() => {
    const controls = controlsRef.current;
    if (!initialized.current && controls) {
      camera.position.copy(desiredPosition);
      controls.target.copy(desiredTarget);
      controls.update();
      initialized.current = true;
    }
    animating.current = true;
  }, [preset, trigger, camera, desiredPosition, desiredTarget]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !animating.current) return;

    const alpha = 1 - Math.exp(-Math.min(delta, 0.1) * 8);
    camera.position.lerp(desiredPosition, alpha);
    controls.target.lerp(desiredTarget, alpha);
    controls.update();

    if (
      camera.position.distanceTo(desiredPosition) < 0.015 &&
      controls.target.distanceTo(desiredTarget) < 0.015
    ) {
      camera.position.copy(desiredPosition);
      controls.target.copy(desiredTarget);
      controls.update();
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={20}
      minPolarAngle={0.08}
      maxPolarAngle={1.48}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

export function View3D({
  layout,
  selectedId,
  onSelect,
  wallMode,
  onToggleWalls,
}: View3DProps) {
  const s = layout.structure;
  const [presetId, setPresetId] = useState<CameraPresetId>('geral');
  const [trigger, setTrigger] = useState(0);

  const activePreset =
    cameraPresets.find((preset) => preset.id === presetId) ?? defaultPreset;

  const handlePreset = (id: CameraPresetId) => {
    setPresetId(id);
    setTrigger((value) => value + 1);
  };

  const wallHeightCm = wallMode === 'cut' ? s.cutWallH : s.ceilingH;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0f172a]">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        gl={{ antialias: true }}
        camera={{
          fov: 42,
          near: 0.1,
          far: 60,
          position: cameraPositionFor(defaultPreset),
        }}
      >
        <color attach="background" args={['#0f172a']} />

        <hemisphereLight
          args={[0xffffff, 0x334155, 0.85]}
          position={[0, 12, 0]}
        />

        <directionalLight
          color={0xfffbeb}
          intensity={0.9}
          position={[6, 11, 7]}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-6.5}
          shadow-camera-right={6.5}
          shadow-camera-top={6.5}
          shadow-camera-bottom={-6.5}
          shadow-bias={-0.0005}
        />

        <Floor3D structure={s} />
        <Walls3D structure={s} wallHeightCm={wallHeightCm} />
        <Furniture3D
          layout={layout}
          selectedId={selectedId}
          onSelect={onSelect}
        />
        <CameraRig preset={activePreset} trigger={trigger} />
      </Canvas>

      <CameraToolbar
        presets={cameraPresets}
        activePreset={presetId}
        onPreset={handlePreset}
        wallMode={wallMode}
        onToggleWalls={onToggleWalls}
      />
    </div>
  );
}
