import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { ResolvedLayout } from '../../core/types';
import { APARTMENT_ELEVATION, toWorldX, toWorldZ } from './coords';

export const EYE_HEIGHT_CM = 150;
const PLAYER_RADIUS_CM = 14;
const MOVE_SPEED_CM_S = 165;
const LOOK_SENSITIVITY = 0.0022;
const MAX_PITCH = Math.PI / 2 - 0.12;
const MOVEMENT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);

interface Box2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface FirstPersonControlsProps {
  layout: ResolvedLayout;
  active: boolean;
}

function buildCollisionBoxes(layout: ResolvedLayout): Box2D[] {
  const s = layout.structure;
  const ti = s.wallThick;
  const boxes: Box2D[] = [
    {
      x1: s.xBathEnd - ti / 2,
      y1: 0,
      x2: s.xBathEnd + ti / 2,
      y2: s.bathTotalH,
    },
    {
      x1: 0,
      y1: s.wallFridgeInternal,
      x2: s.bathDoorX1,
      y2: s.wallFridgeInternal + ti,
    },
    {
      x1: s.bathDoorX2,
      y1: s.wallFridgeInternal,
      x2: s.xBathEnd + s.muretWidth,
      y2: s.wallFridgeInternal + ti,
    },
    {
      x1: s.xDivWall - ti / 2,
      y1: s.doorRoom,
      x2: s.xDivWall + ti / 2,
      y2: s.totalH,
    },
  ];

  for (const item of layout.furniture) {
    if (item.elevationCm >= 100 || item.heightCm <= 15) continue;
    if (item.width <= 35 && item.depth <= 35) continue;
    boxes.push({
      x1: item.x,
      y1: item.y,
      x2: item.x + item.width,
      y2: item.y + item.depth,
    });
  }

  return boxes;
}

function collides(
  boxes: Box2D[],
  totalW: number,
  totalH: number,
  x: number,
  y: number,
): boolean {
  if (
    x < PLAYER_RADIUS_CM ||
    y < PLAYER_RADIUS_CM ||
    x > totalW - PLAYER_RADIUS_CM ||
    y > totalH - PLAYER_RADIUS_CM
  ) {
    return true;
  }
  const radiusSq = PLAYER_RADIUS_CM * PLAYER_RADIUS_CM;
  for (const box of boxes) {
    const closestX = Math.max(box.x1, Math.min(x, box.x2));
    const closestY = Math.max(box.y1, Math.min(y, box.y2));
    const dx = x - closestX;
    const dy = y - closestY;
    if (dx * dx + dy * dy < radiusSq) return true;
  }
  return false;
}

export function FirstPersonControls({
  layout,
  active,
}: FirstPersonControlsProps) {
  const { camera } = useThree();
  const s = layout.structure;
  const collisionBoxes = useMemo(() => buildCollisionBoxes(layout), [layout]);
  const spawn = useMemo(
    () => ({
      x: s.outerWallThick + 35,
      y: (s.entryDoorY1 + s.entryDoorY2) / 2,
      yaw: -Math.PI / 2,
    }),
    [s.outerWallThick, s.entryDoorY1, s.entryDoorY2],
  );

  const position = useRef({ x: spawn.x, y: spawn.y });
  const yaw = useRef(spawn.yaw);
  const pitch = useRef(0);
  const keys = useRef(new Set<string>());
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    if (!active) keys.current.clear();
  }, [active]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!activeRef.current || !MOVEMENT_KEYS.has(event.code)) return;
      event.preventDefault();
      keys.current.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.current.delete(event.code);
    };
    const onBlur = () => {
      keys.current.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const onMouseMove = (event: MouseEvent) => {
      yaw.current -= event.movementX * LOOK_SENSITIVITY;
      pitch.current = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, pitch.current - event.movementY * LOOK_SENSITIVITY),
      );
    };
    document.addEventListener('mousemove', onMouseMove);
    return () => document.removeEventListener('mousemove', onMouseMove);
  }, [active]);

  useFrame((_, delta) => {
    if (active) {
      const pressed = keys.current;
      const forward =
        (pressed.has('KeyW') ? 1 : 0) - (pressed.has('KeyS') ? 1 : 0);
      const strafe =
        (pressed.has('KeyD') ? 1 : 0) - (pressed.has('KeyA') ? 1 : 0);

      if (forward !== 0 || strafe !== 0) {
        const dt = Math.min(delta, 0.25);
        const sin = Math.sin(yaw.current);
        const cos = Math.cos(yaw.current);
        let dx = forward * -sin + strafe * cos;
        let dy = forward * -cos + strafe * -sin;
        const length = Math.hypot(dx, dy);
        dx /= length;
        dy /= length;

        const totalStep = MOVE_SPEED_CM_S * dt;
        const steps = Math.max(1, Math.ceil(totalStep / 5));
        const step = totalStep / steps;
        for (let i = 0; i < steps; i += 1) {
          const pos = position.current;
          const nextX = pos.x + dx * step;
          if (!collides(collisionBoxes, s.totalW, s.totalH, nextX, pos.y)) {
            pos.x = nextX;
          }
          const nextY = pos.y + dy * step;
          if (!collides(collisionBoxes, s.totalW, s.totalH, pos.x, nextY)) {
            pos.y = nextY;
          }
        }
      }
    }

    camera.position.set(
      toWorldX(s, position.current.x),
      APARTMENT_ELEVATION + EYE_HEIGHT_CM / 100,
      toWorldZ(s, position.current.y),
    );
    camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
  });

  return null;
}
