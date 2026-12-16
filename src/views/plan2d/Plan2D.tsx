import type { ResolvedLayout } from '../../core/types';
import { StructureLayer2D } from './StructureLayer2D';
import { FurnitureLayer2D } from './FurnitureLayer2D';
import { DimensionsLayer2D } from './DimensionsLayer2D';

interface Plan2DProps {
  layout: ResolvedLayout;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const PAD_LEFT = 115;
const PAD_RIGHT = 105;
const PAD_TOP = 98;
const PAD_BOTTOM = 105;

export function Plan2D({ layout, selectedId, onSelect }: Plan2DProps) {
  const { structure: s } = layout;
  const viewBoxW = s.totalW + PAD_LEFT + PAD_RIGHT;
  const viewBoxH = s.totalH + PAD_TOP + PAD_BOTTOM;

  const floorLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let tx = s.xDivWall; tx < s.totalW - 0.5; tx += s.tileSize) {
    floorLines.push({ x1: tx, y1: 0, x2: tx, y2: s.totalH });
  }
  for (let tx = s.xDivWall - s.tileSize; tx > 0.5; tx -= s.tileSize) {
    floorLines.push({ x1: tx, y1: 0, x2: tx, y2: s.totalH });
  }
  for (let ty = s.tileSize; ty < s.totalH - 0.5; ty += s.tileSize) {
    floorLines.push({ x1: 0, y1: ty, x2: s.totalW, y2: ty });
  }

  return (
    <div className="plan-canvas-wrap flex h-full w-full items-center justify-center overflow-auto p-2 sm:p-5">
      <svg
        id="floorplan-svg"
        className="h-auto w-full max-w-[1100px] select-none"
        viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Planta baixa da kitnet Gui e Nicole"
      >
        <defs>
          <pattern
            id="island-hatch"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="18" height="18" fill="#f1f5f9" />
            <line x1="0" y1="0" x2="0" y2="18" stroke="#475569" strokeWidth="4" />
          </pattern>
          <filter id="selected-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#0284c7" floodOpacity="0.9" />
          </filter>
        </defs>

        <g
          transform={`translate(${PAD_LEFT}, ${PAD_TOP})`}
          fontFamily="Inter, sans-serif"
        >
          <rect x={0} y={0} width={s.totalW} height={s.totalH} fill="#ffffff" />

          <g stroke="rgba(148,163,184,0.32)" strokeWidth={1}>
            {floorLines.map((line, index) => (
              <line
                key={index}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
              />
            ))}
          </g>

          <StructureLayer2D layout={layout} />
          <FurnitureLayer2D
            layout={layout}
            selectedId={selectedId}
            onSelect={onSelect}
          />
          <DimensionsLayer2D layout={layout} />
        </g>
      </svg>
    </div>
  );
}
