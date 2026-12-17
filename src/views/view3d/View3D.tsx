import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ResolvedLayout } from '../../core/types';
import { Floor3D } from './Floor3D';
import { Walls3D } from './Walls3D';
import { Exterior3D } from './Exterior3D';
import { Furniture3D } from './Furniture3D';
import { Decor3D } from './Decor3D';
import { FirstPersonControls } from './FirstPersonControls';
import { APARTMENT_ELEVATION } from './coords';

interface View3DProps {
  layout: ResolvedLayout;
}

function SceneSetup() {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 0.82;
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.36;
    roomEnv.dispose();
    pmrem.dispose();

    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
}

function SunLight() {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();

  useEffect(() => {
    const light = lightRef.current;
    if (!light) return;
    light.target.position.set(0.6, APARTMENT_ELEVATION + 0.55, 0.65);
    scene.add(light.target);
    return () => {
      scene.remove(light.target);
    };
  }, [scene]);

  return (
    <directionalLight
      ref={lightRef}
      position={[1.4, APARTMENT_ELEVATION + 4.1, -5.2]}
      intensity={1.42}
      color="#fff0d8"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-near={0.5}
      shadow-camera-far={14}
      shadow-camera-left={-5.5}
      shadow-camera-right={5.5}
      shadow-camera-top={5.5}
      shadow-camera-bottom={-5.5}
      shadow-bias={-0.00035}
      shadow-normalBias={0.018}
    />
  );
}

export function View3D({ layout }: View3DProps) {
  const s = layout.structure;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [exploring, setExploring] = useState(false);
  const usingPointerLock = useRef(false);

  useEffect(() => {
    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === canvasRef.current;
      if (locked) {
        usingPointerLock.current = true;
        setExploring(true);
      } else if (usingPointerLock.current) {
        usingPointerLock.current = false;
        setExploring(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !usingPointerLock.current) {
        setExploring(false);
      }
    };
    document.addEventListener('pointerlockchange', onPointerLockChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      if (document.pointerLockElement === canvasRef.current) {
        document.exitPointerLock();
      }
    };
  }, []);

  const handleStart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const lockRequest = canvas.requestPointerLock();
      lockRequest.catch(() => {
        usingPointerLock.current = false;
        setExploring(true);
      });
    } catch {
      usingPointerLock.current = false;
      setExploring(true);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1b1a18]">
      <Canvas
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 80, near: 0.03, far: 60 }}
        onCreated={({ gl }) => {
          canvasRef.current = gl.domElement;
        }}
      >
        <color attach="background" args={['#c3d2df']} />

        <SceneSetup />
        <ambientLight intensity={0.09} color="#fff4e6" />
        <hemisphereLight
          args={['#fff6ea', '#6f5f4e', 0.28]}
          position={[0, APARTMENT_ELEVATION + 8, 0]}
        />
        <SunLight />
        <directionalLight
          position={[6, APARTMENT_ELEVATION + 3.2, -0.8]}
          intensity={0.3}
          color="#e2edff"
        />

        <Exterior3D structure={s} />
        <group position={[0, APARTMENT_ELEVATION, 0]}>
          <Floor3D structure={s} />
          <Walls3D structure={s} wallHeightCm={s.ceilingH} />
          <Decor3D layout={layout} />
          <Furniture3D layout={layout} />
        </group>
        <FirstPersonControls layout={layout} active={exploring} />
      </Canvas>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(20,15,10,0.2) 100%)',
        }}
      />

      {exploring ? (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-stone-950/55 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-stone-100 shadow-lg backdrop-blur-md">
          WASD andar · Mouse olhar · Esc sair
        </div>
      ) : (
        <button
          type="button"
          onClick={handleStart}
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-gradient-to-b from-stone-950/55 via-stone-950/35 to-stone-950/65 px-6 text-center text-white backdrop-blur-[2px]"
        >
          <span className="text-xl font-bold tracking-tight drop-shadow-md">
            Explorar o apartamento em 1ª pessoa
          </span>
          <span className="text-sm text-stone-100/90 drop-shadow">
            Clique para começar · Visão a 150 cm do chão
          </span>
          <span className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-stone-100 shadow-sm">
            WASD para andar · Mouse para olhar · Esc para liberar o cursor
          </span>
        </button>
      )}
    </div>
  );
}
