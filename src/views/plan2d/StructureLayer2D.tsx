import type { ResolvedFurniture, ResolvedLayout } from '../../core/types';

interface StructureLayer2DProps {
  layout: ResolvedLayout;
}

const WALL = '#0f172a';
const WINDOW = '#0284c7';
const DOOR = '#92400e';
const SUBTLE = '#64748b';

function RoomLabel({
  x,
  y,
  title,
  sub,
  rotate,
}: {
  x: number;
  y: number;
  title: string;
  sub?: string;
  rotate?: number;
}) {
  return (
    <g
      transform={
        rotate !== undefined ? `rotate(${rotate} ${x} ${y})` : undefined
      }
    >
      <text
        x={x}
        y={y}
        fill="#0f172a"
        textAnchor="middle"
        fontSize={19}
        fontWeight={700}
      >
        {title}
      </text>
      {sub ? (
        <text
          x={x}
          y={y + 19}
          fill="#475569"
          textAnchor="middle"
          fontSize={12.5}
          fontWeight={500}
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

export function StructureLayer2D({ layout }: StructureLayer2DProps) {
  const s = layout.structure;
  const washer: ResolvedFurniture | undefined = layout.byId.washer;
  const wallCenterY = s.wallFridgeInternal + s.wallThick / 2;

  const kitchenLabelX = washer
    ? (washer.x + washer.width + s.xIslandStart) / 2
    : (s.xBathEnd + s.xIslandStart) / 2;

  return (
    <g>
      <rect
        x={0}
        y={0}
        width={s.totalW}
        height={s.totalH}
        fill="none"
        stroke={WALL}
        strokeWidth={7}
      />

      <line
        x1={s.xBathEnd}
        y1={0}
        x2={s.xBathEnd}
        y2={s.bathTotalH}
        stroke={WALL}
        strokeWidth={7}
      />
      <line
        x1={0}
        y1={wallCenterY}
        x2={s.xBathEnd}
        y2={wallCenterY}
        stroke={WALL}
        strokeWidth={s.wallThick}
      />
      <line
        x1={s.xBathEnd}
        y1={wallCenterY}
        x2={s.xBathEnd + s.muretWidth}
        y2={wallCenterY}
        stroke={SUBTLE}
        strokeWidth={3.5}
      />
      <line
        x1={s.xDivWall}
        y1={s.doorRoom}
        x2={s.xDivWall}
        y2={s.totalH}
        stroke={WALL}
        strokeWidth={6}
      />

      <g stroke={WINDOW} strokeWidth={10}>
        <line
          x1={s.xBathEnd - s.windows.bath.offsetFromBathEnd}
          y1={0}
          x2={
            s.xBathEnd -
            s.windows.bath.offsetFromBathEnd +
            s.windows.bath.width
          }
          y2={0}
        />
        <line
          x1={s.xBathEnd + s.windows.kitchen.offsetFromBathStart}
          y1={0}
          x2={
            s.xBathEnd +
            s.windows.kitchen.offsetFromBathStart +
            s.windows.kitchen.width
          }
          y2={0}
        />
        <line
          x1={s.xWinMainStart}
          y1={0}
          x2={s.xWinMainEnd}
          y2={0}
        />
        <line
          x1={s.totalW}
          y1={s.bedroomWindowY1}
          x2={s.totalW}
          y2={s.bedroomWindowY2}
        />
      </g>

      <g stroke={DOOR} strokeWidth={10}>
        <line
          x1={0}
          y1={s.entryDoorY1}
          x2={0}
          y2={s.entryDoorY2}
        />
        <line
          x1={s.bathDoorX1}
          y1={wallCenterY}
          x2={s.bathDoorX2}
          y2={wallCenterY}
        />
        <line
          x1={s.xDivWall}
          y1={2}
          x2={s.xDivWall}
          y2={s.doorRoom}
        />
      </g>

      <RoomLabel
        x={s.bathW / 2}
        y={s.wallFridgeInternal / 2 + 4}
        title="banheiro"
        sub={`~${s.bathW} × ${s.wallFridgeInternal} cm`}
      />
      <RoomLabel
        x={s.bathW / 2}
        y={s.bathTotalH + s.entryCorridorH / 2 - 12}
        title="entrada"
        sub={`corredor ${s.entryCorridorH} cm`}
      />
      <text
        x={kitchenLabelX}
        y={s.wallFridgeInternal / 2}
        fill="#475569"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={14}
        fontWeight={700}
        transform={`rotate(-90 ${kitchenLabelX} ${s.wallFridgeInternal / 2})`}
      >
        cozinha
      </text>
    </g>
  );
}
