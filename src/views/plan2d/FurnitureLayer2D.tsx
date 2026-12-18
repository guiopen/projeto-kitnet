import type { ResolvedFurniture, ResolvedLayout } from '../../core/types';

interface FurnitureLayer2DProps {
  layout: ResolvedLayout;
}

function fmt(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1).replace('.', ',');
}

function renderFurniture(item: ResolvedFurniture, layout: ResolvedLayout) {
  const meta = item.meta as Record<string, any>;
  const { x, y, width: w, depth: d } = item;

  switch (item.id) {
    case 'island': {
      const sink = meta.sink as {
        offsetX: number;
        offsetY: number;
        radius: number;
        innerRadius: number;
      };
      const cooktop = meta.cooktop as {
        widthX: number;
        depthY: number;
        marginFromEnd: number;
        burners: Array<{ dx: number; radius: number }>;
      };
      const cx = x + sink.offsetX;
      const cy = y + sink.offsetY;
      const bx = x + w / 2;
      const by = y + d / 2;
      const ctX = x + (w - cooktop.widthX) / 2;
      const ctY = y + d - cooktop.marginFromEnd - cooktop.depthY;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            fill="url(#island-hatch)"
            stroke="#0f172a"
            strokeWidth={4}
          />
          <circle
            cx={cx}
            cy={cy}
            r={sink.radius}
            fill="#f8fafc"
            stroke="#334155"
            strokeWidth={2.2}
          />
          <circle
            cx={cx}
            cy={cy}
            r={sink.innerRadius}
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth={1.2}
          />
          <circle cx={cx} cy={cy} r={2.5} fill="#475569" />
          <line
            x1={cx}
            y1={y + 6}
            x2={cx}
            y2={cy - 7}
            stroke="#0f172a"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <text
            x={cx}
            y={cy + 29}
            fill="#0f172a"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
          >
            Pia
          </text>

          <rect
            x={bx - 36}
            y={by - 22}
            width={72}
            height={44}
            rx={5}
            fill="#ffffff"
            opacity={0.94}
          />
          <text
            x={bx}
            y={by - 3}
            fill="#0f172a"
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
          >
            ilha
          </text>
          <text
            x={bx}
            y={by + 13}
            fill="#059669"
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
          >
            {fmt(d)}×{fmt(w)}
          </text>

          <rect
            x={ctX}
            y={ctY}
            width={cooktop.widthX}
            height={cooktop.depthY}
            rx={3}
            fill="#1e293b"
            stroke="#0f172a"
            strokeWidth={1.5}
          />
          {cooktop.burners.map((burner) => (
            <circle
              key={burner.dx}
              cx={ctX + burner.dx}
              cy={ctY + cooktop.depthY / 2}
              r={burner.radius}
              fill="none"
              stroke="#f8fafc"
              strokeWidth={1.6}
            />
          ))}
          <text
            x={x + w + 6}
            y={ctY + 12}
            fill="#0f172a"
            textAnchor="start"
            fontSize={10}
            fontWeight={700}
          >
            Cooktop indução
          </text>
          <text
            x={x + w + 6}
            y={ctY + 24}
            fill="#059669"
            textAnchor="start"
            fontSize={9.5}
            fontWeight={600}
          >
            {fmt(cooktop.widthX)}×{fmt(cooktop.depthY)}
          </text>
        </>
      );
    }

    case 'stool1':
    case 'stool2': {
      const cx = x + w / 2;
      const cy = y + d / 2;
      const r = w / 2;
      return (
        <>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="#f1f5f9"
            stroke="#334155"
            strokeWidth={2}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r - 5}
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth={1}
          />
          {item.id === 'stool1' ? (
            <text
              x={cx + 20}
              y={cy + 3}
              fill="#475569"
              textAnchor="start"
              fontSize={9}
              fontWeight={600}
            >
              2 bancos Ø{fmt(w)}
            </text>
          ) : null}
        </>
      );
    }

    case 'shoeRack':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth={1.8}
          />
          <text
            x={x + w / 2}
            y={y + d / 2 - 2}
            fill="#78350f"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
          >
            Sapateira
          </text>
          <text
            x={x + w / 2}
            y={y + d / 2 + 9}
            fill="#78350f"
            textAnchor="middle"
            fontSize={9}
            fontWeight={600}
          >
            {fmt(w)}×{fmt(d)}
          </text>
        </>
      );

    case 'bathBox': {
      const boxH = d;
      return (
        <>
          <rect
            x={x + 3}
            y={y + 3}
            width={w - 6}
            height={boxH - 3}
            fill="#e0f2fe"
            opacity={0.7}
          />
          <line
            x1={x + 3}
            y1={y + boxH}
            x2={x + w - 3}
            y2={y + boxH}
            stroke="#0284c7"
            strokeWidth={3}
          />
          <circle
            cx={x + 24}
            cy={y + boxH / 2}
            r={7}
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth={1.8}
          />
          <rect
            x={x + 44}
            y={y + boxH - 18}
            width={9}
            height={9}
            rx={1}
            fill="#bae6fd"
            stroke="#0369a1"
            strokeWidth={1.2}
          />
          <text
            x={x + w / 2 + 12}
            y={y + boxH / 2 + 4}
            fill="#0369a1"
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
          >
            Box (40% • ~{fmt(boxH)} cm)
          </text>
        </>
      );
    }

    case 'toilet':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={16}
            height={d}
            rx={3}
            fill="#f8fafc"
            stroke="#475569"
            strokeWidth={1.8}
          />
          <ellipse
            cx={x + 34}
            cy={y + d / 2}
            rx={18}
            ry={14}
            fill="#ffffff"
            stroke="#475569"
            strokeWidth={1.8}
          />
          <text
            x={x + 30}
            y={y + d + 10}
            fill="#475569"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
          >
            Vaso
          </text>
        </>
      );

    case 'bathSink': {
      const cx = x + w / 2;
      const cy = y + d / 2;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#f1f5f9"
            stroke="#475569"
            strokeWidth={2}
          />
          <rect
            x={x + 7}
            y={y + 18}
            width={w - 16}
            height={d - 36}
            rx={4}
            fill="#ffffff"
            stroke="#64748b"
            strokeWidth={1.4}
          />
          <circle cx={x + w - 14} cy={cy} r={2.2} fill="#475569" />
          <text
            x={cx}
            y={cy}
            fill="#334155"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={9.5}
            fontWeight={700}
            transform={`rotate(-90 ${cx} ${cy})`}
          >
            Pia
          </text>
        </>
      );
    }

    case 'cooktopCounter':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#f8fafc"
            stroke="#334155"
            strokeWidth={2}
          />
          <text
            x={x + w / 2}
            y={y + d / 2 - 3}
            fill="#0f172a"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
          >
            Gaveteiro
          </text>
          <text
            x={x + w / 2}
            y={y + d / 2 + 9}
            fill="#059669"
            textAnchor="middle"
            fontSize={9}
            fontWeight={600}
          >
            {fmt(d)}×{fmt(w)}
          </text>
        </>
      );

    case 'kitchenCountertop':
      return (
        <rect
          x={x}
          y={y}
          width={w}
          height={d}
          rx={3}
          fill="#94a3b8"
          fillOpacity={0.18}
          stroke="#475569"
          strokeWidth={1.6}
          strokeDasharray="5 2"
        />
      );

    case 'microwave':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#e4e4e7"
            stroke="#3f3f46"
            strokeWidth={1.8}
          />
          <text
            x={x + w / 2}
            y={y + d / 2 + 2.5}
            fill="#3f3f46"
            textAnchor="middle"
            fontSize={7.5}
            fontWeight={700}
          >
            Micro-ondas
          </text>
        </>
      );

    case 'airFryer':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={5}
            fill="#3f3f46"
            stroke="#18181b"
            strokeWidth={1.8}
          />
          <text
            x={x + w / 2}
            y={y + d / 2 + 2.5}
            fill="#f4f4f5"
            textAnchor="middle"
            fontSize={7.5}
            fontWeight={700}
          >
            Air fryer
          </text>
        </>
      );

    case 'washer':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={4}
            fill="#e0f2fe"
            stroke="#0284c7"
            strokeWidth={2.2}
          />
          <line
            x1={x + w - 5}
            y1={y + 14}
            x2={x + w - 5}
            y2={y + d - 14}
            stroke="#0369a1"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <text
            x={x + w / 2 - 2}
            y={y + d / 2 - 14}
            fill="#0c4a6e"
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
          >
            Lava e Seca
          </text>
          <text
            x={x + w / 2 - 2}
            y={y + d / 2 - 2}
            fill="#0369a1"
            textAnchor="middle"
            fontSize={8.5}
            fontWeight={600}
          >
            Eco Bubble
          </text>
          <text
            x={x + w / 2 - 2}
            y={y + d / 2 + 9}
            fill="#0369a1"
            textAnchor="middle"
            fontSize={9}
            fontWeight={600}
          >
            8.5kg
          </text>
          <text
            x={x + w / 2 - 2}
            y={y + d / 2 + 21}
            fill="#0369a1"
            textAnchor="middle"
            fontSize={9}
            fontWeight={600}
          >
            {fmt(d)} × {fmt(w)}
          </text>
        </>
      );

    case 'fridge':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={4}
            fill="#f1f5f9"
            stroke="#334155"
            strokeWidth={2.2}
          />
          <text
            x={x + w / 2}
            y={y + d / 2 - 10}
            fill="#0f172a"
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
          >
            Geladeira
          </text>
          <text
            x={x + w / 2}
            y={y + d / 2 + 3}
            fill="#475569"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={600}
          >
            Consul 340L
          </text>
          <text
            x={x + w / 2}
            y={y + d / 2 + 16}
            fill="#475569"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={600}
          >
            {fmt(d)} × {fmt(w)}
          </text>
          {layout.byId.fridge ? (
            <text
              x={x + w + 14}
              y={
                y -
                layout.structure.applianceGap / 2 +
                3
              }
              fill="#64748b"
              textAnchor="start"
              fontSize={9}
              fontWeight={700}
            >
              {fmt(layout.structure.applianceGap)} cm
            </text>
          ) : null}
        </>
      );

    case 'sofa': {
      const cushionX = x + (w - 18) / 2;
      const cushionY = y + d / 2;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={6}
            fill="#f5efe6"
            stroke="#a1886f"
            strokeWidth={2.5}
          />
          <rect
            x={x + w - 18}
            y={y + 2}
            width={16}
            height={d - 4}
            rx={4}
            fill="#ebe0d0"
            stroke="#c4b29a"
            strokeWidth={1.5}
          />
          <rect
            x={x + 2}
            y={y + 2}
            width={w - 4}
            height={14}
            rx={3}
            fill="#ebe0d0"
            stroke="#c4b29a"
            strokeWidth={1.5}
          />
          <rect
            x={x + 2}
            y={y + d - 16}
            width={w - 4}
            height={14}
            rx={3}
            fill="#ebe0d0"
            stroke="#c4b29a"
            strokeWidth={1.5}
          />
          <text
            x={cushionX}
            y={cushionY - 4}
            fill="#5c4b3a"
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
          >
            Sofá
          </text>
          <text
            x={cushionX}
            y={cushionY + 12}
            fill="#8a7560"
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={600}
          >
            {fmt(d)}×{fmt(w)}
          </text>
        </>
      );
    }

    case 'rollingTable': {
      const midX = x + w / 2;
      const midY = y + d / 2;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={6}
            fill="#e6ccb2"
            stroke="#8b5e3c"
            strokeWidth={2.4}
          />
          <rect
            x={x + 4}
            y={y + 10}
            width={w - 8}
            height={d - 20}
            rx={3}
            fill="#f3e4d4"
            stroke="#b08968"
            strokeWidth={1.2}
          />
          <rect
            x={x + 3}
            y={y + 2}
            width={w - 6}
            height={4}
            rx={1}
            fill="#7f5d3b"
          />
          <rect
            x={x + 3}
            y={y + d - 6}
            width={w - 6}
            height={4}
            rx={1}
            fill="#7f5d3b"
          />
          {[
            [x + 6, y + 4],
            [x + w - 6, y + 4],
            [x + 6, y + d - 4],
            [x + w - 6, y + d - 4],
          ].map(([cx, cy], index) => (
            <circle key={index} cx={cx} cy={cy} r={2.3} fill="#543927" />
          ))}
          <text
            x={midX}
            y={midY}
            fill="#5b3a1e"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10}
            fontWeight={700}
            transform={`rotate(-90 ${midX} ${midY})`}
          >
            Mesa ponte rodinhas • {fmt(d)}×{fmt(w)} cm
          </text>
        </>
      );
    }

    case 'bed': {
      const pillowW = (w - 24) / 2;
      const pillowY = y + d - 38;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={5}
            fill="#eef2ff"
            stroke="#4338ca"
            strokeWidth={2.5}
          />
          <rect
            x={x + 8}
            y={pillowY}
            width={pillowW}
            height={30}
            rx={6}
            fill="#ffffff"
            stroke="#818cf8"
            strokeWidth={1.5}
          />
          <rect
            x={x + 16 + pillowW}
            y={pillowY}
            width={pillowW}
            height={30}
            rx={6}
            fill="#ffffff"
            stroke="#818cf8"
            strokeWidth={1.5}
          />
          <line
            x1={x + 4}
            y1={y + d - 52}
            x2={x + w - 4}
            y2={y + d - 52}
            stroke="#818cf8"
            strokeWidth={1.5}
          />
          <text
            x={x + w / 2}
            y={y + 58}
            fill="#312e81"
            textAnchor="middle"
            fontSize={14}
            fontWeight={700}
          >
            Cama
          </text>
          <text
            x={x + w / 2}
            y={y + 75}
            fill="#4f46e5"
            textAnchor="middle"
            fontSize={11.5}
            fontWeight={600}
          >
            {fmt(w)} × {fmt(d)} cm
          </text>
        </>
      );
    }

    case 'nightstand': {
      const cx = x + w / 2;
      const cy = y + d / 2;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#ecfdf5"
            stroke="#059669"
            strokeWidth={2}
          />
          <text
            x={cx}
            y={cy}
            fill="#065f46"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={9.5}
            fontWeight={700}
            transform={`rotate(-90 ${cx} ${cy})`}
          >
            Apoio {fmt(w)}
          </text>
        </>
      );
    }

    case 'wardrobe':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={3}
            fill="#fef3c7"
            stroke="#b45309"
            strokeWidth={2.2}
          />
          <text
            x={x + w / 2}
            y={y + 28}
            fill="#78350f"
            textAnchor="middle"
            fontSize={13}
            fontWeight={700}
          >
            Armário
          </text>
          <text
            x={x + w / 2}
            y={y + 44}
            fill="#b45309"
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
          >
            {fmt(w)} × {fmt(d)} cm
          </text>
        </>
      );

    case 'laundryBasket':
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={7}
            fill="#ffe4e6"
            stroke="#e11d48"
            strokeWidth={2}
          />
          <text
            x={x + w / 2}
            y={y + 20}
            fill="#9f1239"
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={700}
          >
            Cesto
          </text>
          <text
            x={x + w / 2}
            y={y + 32}
            fill="#be123c"
            textAnchor="middle"
            fontSize={8.5}
            fontWeight={600}
          >
            {fmt(w)}×{fmt(d)}
          </text>
        </>
      );

    case 'desk': {
      const cornerRadius = (meta.cornerRadius as number | undefined) ?? 0;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={cornerRadius}
            fill="#e0f2fe"
            stroke="#0284c7"
            strokeWidth={2.2}
          />
          <text
            x={x + w / 2}
            y={y + 19}
            fill="#075985"
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
          >
            Bancada
          </text>
          <text
            x={x + w / 2}
            y={y + 32}
            fill="#0369a1"
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={600}
          >
            {fmt(w)} × {fmt(d)} cm
          </text>
        </>
      );
    }

    case 'deskChair': {
      const cx = x + w / 2;
      const cy = y + d / 2;
      return (
        <>
          <rect
            x={cx - 25}
            y={cy - 25 + 4}
            width={50}
            height={42}
            rx={10}
            fill="#ffffff"
            stroke="#334155"
            strokeWidth={2}
          />
          <rect
            x={cx - 21}
            y={cy + 25 - 9}
            width={42}
            height={8}
            rx={4}
            fill="#ffffff"
            stroke="#334155"
            strokeWidth={1.6}
          />
          <text
            x={cx}
            y={cy + 2}
            fill="#334155"
            textAnchor="middle"
            fontSize={8.5}
            fontWeight={700}
          >
            Cadeira
          </text>
        </>
      );
    }

    case 'tv': {
      const centerX = x + w / 2;
      return (
        <>
          <rect
            x={x}
            y={y}
            width={w}
            height={d}
            rx={2}
            fill="#0f172a"
          />
          <line
            x1={x + 4}
            y1={y + d}
            x2={x + w - 4}
            y2={y + d}
            stroke="#38bdf8"
            strokeWidth={2}
          />
          <line
            x1={centerX}
            y1={-8}
            x2={centerX}
            y2={y}
            stroke="#0f172a"
            strokeWidth={1.4}
          />
          <text
            x={centerX}
            y={-14}
            fill="#0f172a"
            textAnchor="middle"
            fontSize={11.5}
            fontWeight={700}
          >
            TV parede ({fmt(w)} cm • centralizada)
          </text>
        </>
      );
    }

    default:
      return (
        <rect
          x={x}
          y={y}
          width={w}
          height={d}
          fill={item.color}
          stroke="#0f172a"
          strokeWidth={1.5}
        />
      );
  }
}

export function FurnitureLayer2D({ layout }: FurnitureLayer2DProps) {
  return (
    <g>
      {layout.furniture.map((item) => (
        <g key={item.id} data-item-id={item.id}>
          {renderFurniture(item, layout)}
        </g>
      ))}
    </g>
  );
}
