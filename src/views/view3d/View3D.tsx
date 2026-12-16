import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { ResolvedLayout } from '../../core/types';
import { cameraPositionFor, defaultPreset } from '../../data/cameraPresets';
import { Floor3D } from './Floor3D';
import { Walls3D } from './Walls3D';
import { Furniture3D } from './Furniture3D';

interface View3DProps {
  layout: ResolvedLayout;
}

function CameraControls() {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const initialized = useRef(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls || initialized.current) return;

    const aspect = size.width / Math.max(size.height, 1);
    const fitScale = Math.min(1.85, Math.max(1, 1.45 / aspect));
    const position = cameraPositionFor({
      ...defaultPreset,
      radius: Math.min(defaultPreset.radius * fitScale, 18),
    });

    camera.position.set(...position);
    controls.target.set(...defaultPreset.target);
    controls.update();
    initialized.current = true;
  }, [camera, size]);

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
    />
  );
}

export function View3D({ layout }: View3DProps) {
  const s = layout.structure;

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
        <Walls3D structure={s} wallHeightCm={s.cutWallH} />
        <Furniture3D layout={layout} />
        <CameraControls />
      </Canvas>
    </div>
  );
}
