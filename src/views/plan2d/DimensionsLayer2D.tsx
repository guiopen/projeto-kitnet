import type { ComputedClearance, ResolvedLayout } from '../../core/types';

interface DimensionsLayer2DProps {
  layout: ResolvedLayout;
}

interface DimLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  certain: boolean;
  textOffset?: number;
  vertical?: boolean;
}

function DimLine({
  x1,
  y1,
  x2,
  y2,
  label,
  certain,
  textOffset = -10,
  vertical = false,
}: DimLineProps) {
  const color = certain ? '#059669' : '#64748b';
  const tick = 6;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  return (
    <g stroke={color} fill={color}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeWidth={certain ? 1.8 : 1.3}
        strokeDasharray={certain ? undefined : '5,4'}
      />
      {!vertical ? (
        <>
          <line x1={x1} y1={y1 - tick} x2={x1} y2={y1 + tick} strokeWidth={1.6} />
          <line x1={x2} y1={y2 - tick} x2={x2} y2={y2 + tick} strokeWidth={1.6} />
        </>
      ) : (
        <>
          <line x1={x1 - tick} y1={y1} x2={x1 + tick} y2={y1} strokeWidth={1.6} />
          <line x1={x2 - tick} y1={y2} x2={x2 + tick} y2={y2} strokeWidth={1.6} />
        </>
      )}
      <text
        x={vertical ? mx + textOffset : mx}
        y={vertical ? my : my + textOffset}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={certain ? 14 : 12.5}
        fontWeight={certain ? 700 : 500}
        stroke="none"
        transform={
          vertical
            ? `rotate(-90 ${mx + textOffset} ${my})`
            : undefined
        }
      >
        {label}
      </text>
    </g>
  );
}

function fmt(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function fmtCm(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',');
}

function ClearanceMark({ clearance }: { clearance: ComputedClearance }) {
  const { x1, y1, x2, y2, label, id } = clearance;
  const isVertical = Math.abs(x2 - x1) < 0.01;
  const isDiagonal = Math.abs(x2 - x1) >= 0.01 && Math.abs(y2 - y1) >= 0.01;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const color = '#059669';

  if (id === 'kitchen-counter-gap') {
    return (
      <g stroke={color} fill={color}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          strokeWidth={1.5}
          strokeDasharray="3,2"
        />
        <text
          x={x1 + 5}
          y={(y1 + y2) / 2 + 3}
          fontSize={9.5}
          fontWeight={700}
          textAnchor="start"
          stroke="none"
        >
          {label}
        </text>
      </g>
    );
  }

  if (isDiagonal) {
    return (
      <g stroke={color} fill={color}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          strokeWidth={1.8}
          strokeDasharray="4,3"
        />
        <circle cx={x1} cy={y1} r={2.8} stroke="none" />
        <circle cx={x2} cy={y2} r={2.8} stroke="none" />
        <text
          x={mx + 12}
          y={my + 12}
          fontSize={11}
          fontWeight={700}
          textAnchor="middle"
          stroke="none"
        >
          {label}
        </text>
      </g>
    );
  }

  return (
    <g stroke={color} fill={color}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        strokeWidth={1.5}
        strokeDasharray="4,3"
      />
      <text
        x={isVertical ? mx + 14 : mx}
        y={isVertical ? my : my - 7}
        fontSize={11.5}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="middle"
        stroke="none"
        transform={
          isVertical ? `rotate(-90 ${mx + 14} ${my})` : undefined
        }
      >
        {label}
      </text>
    </g>
  );
}

export function DimensionsLayer2D({ layout }: DimensionsLayer2DProps) {
  const s = layout.structure;
  const W = s.totalW;
  const H = s.totalH;
  const area = fmt((W * H) / 10000);

  const visibleClearances = layout.clearances.filter(
    (clearance) => clearance.id !== 'table-sofa',
  );

  return (
    <g>
      <DimLine
        x1={0}
        y1={-44}
        x2={s.xBathEnd}
        y2={-44}
        label={`~${fmtCm(s.bathW)} cm`}
        certain={false}
        textOffset={-10}
      />
      <DimLine
        x1={s.xBathEnd}
        y1={-44}
        x2={s.xIslandStart}
        y2={-44}
        label={`~${fmtCm(s.kitchenW)} cm`}
        certain={false}
        textOffset={-10}
      />
      <DimLine
        x1={s.xIslandStart}
        y1={-44}
        x2={s.xIslandEnd}
        y2={-44}
        label={`${fmtCm(s.islandW)} cm`}
        certain
        textOffset={-10}
      />
      <DimLine
        x1={s.xIslandEnd}
        y1={-44}
        x2={s.xDivWall}
        y2={-44}
        label={`${fmtCm(s.distToIsland)} cm`}
        certain
        textOffset={-10}
      />
      <DimLine
        x1={s.xDivWall}
        y1={-44}
        x2={s.xEnd}
        y2={-44}
        label={`${fmtCm(s.bedroomW)} cm (${s.floorTileCount} pisos)`}
        certain
        textOffset={-10}
      />
      <DimLine
        x1={0}
        y1={-76}
        x2={W}
        y2={-76}
        label={`Comprimento útil estimado: ~${fmtCm(W)} cm (${(W / 100).toFixed(2).replace('.', ',')} m)`}
        certain={false}
        textOffset={-10}
      />

      <DimLine
        x1={s.xIslandEnd}
        y1={H + 32}
        x2={s.xDivWall}
        y2={H + 32}
        label={`${fmtCm(s.distToIsland)} cm (até ilha)`}
        certain
        textOffset={18}
      />
      <DimLine
        x1={s.xIslandStart}
        y1={H + 32}
        x2={s.xIslandEnd}
        y2={H + 32}
        label={`${fmtCm(s.islandW)} cm`}
        certain
        textOffset={18}
      />
      <DimLine
        x1={0}
        y1={H + 72}
        x2={W}
        y2={H + 72}
        label={`~${fmtCm(W)} cm × ${fmtCm(H)} cm = ${area} m² úteis`}
        certain={false}
        textOffset={18}
      />

      <DimLine
        x1={-30}
        y1={0}
        x2={-30}
        y2={s.wallFridgeInternal}
        label={`${fmtCm(s.wallFridgeInternal)} cm (interno)`}
        certain
        textOffset={-14}
        vertical
      />
      <DimLine
        x1={-30}
        y1={s.bathTotalH}
        x2={-30}
        y2={H}
        label={`${fmtCm(s.entryCorridorH)} cm (corredor)`}
        certain
        textOffset={-14}
        vertical
      />
      <DimLine
        x1={-74}
        y1={0}
        x2={-74}
        y2={s.bathTotalH}
        label={`${fmtCm(s.bathTotalH)} cm (c/ parede)`}
        certain
        textOffset={-14}
        vertical
      />
      <DimLine
        x1={-100}
        y1={0}
        x2={-100}
        y2={H}
        label={`${fmtCm(H)} cm`}
        certain
        textOffset={-11}
        vertical
      />

      <DimLine
        x1={s.xEnd + 32}
        y1={0}
        x2={s.xEnd + 32}
        y2={s.doorRoom}
        label={`${fmtCm(s.doorRoom)} cm (porta)`}
        certain
        textOffset={15}
        vertical
      />
      <DimLine
        x1={s.xEnd + 32}
        y1={s.doorRoom}
        x2={s.xEnd + 32}
        y2={H}
        label={`${fmtCm(s.wallDivRoom)} cm (divisória)`}
        certain
        textOffset={15}
        vertical
      />
      <DimLine
        x1={s.xEnd + 72}
        y1={0}
        x2={s.xEnd + 72}
        y2={H}
        label={`${fmtCm(H)} cm`}
        certain
        textOffset={15}
        vertical
      />

      <text
        x={(s.xWinMainStart + s.xDivWall) / 2}
        y={-14}
        fill="#0284c7"
        textAnchor="middle"
        fontSize={12.5}
        fontWeight={700}
      >
        Janelão {fmtCm(s.wallWindow)} cm • peitoril {fmtCm(s.windowSill)} cm
      </text>

      {visibleClearances.map((clearance) => (
        <ClearanceMark key={clearance.id} clearance={clearance} />
      ))}
    </g>
  );
}
