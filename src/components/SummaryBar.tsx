import type { ResolvedLayout, ValidationIssue } from '../core/types';

interface SummaryBarProps {
  layout: ResolvedLayout;
  issues: ValidationIssue[];
}

function fmt(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1).replace('.', ',');
}

export function SummaryBar({ layout, issues }: SummaryBarProps) {
  const sofa = layout.byId.sofa;
  const rollingTable = layout.byId.rollingTable;
  const bed = layout.byId.bed;
  const nightstand = layout.byId.nightstand;
  const wardrobe = layout.byId.wardrobe;
  const desk = layout.byId.desk;
  const cooktopCounter = layout.byId.cooktopCounter;
  const deskMeta = desk?.meta as
    | {
        mainWidth?: number;
        mainDepth?: number;
        extWidth?: number;
        extDepth?: number;
      }
    | undefined;

  const cards = [
    {
      label: 'Sofá + Mesa Ponte',
      value:
        sofa && rollingTable
          ? `${fmt(sofa.depth)} / ${fmt(rollingTable.depth)}×${fmt(rollingTable.width)} cm`
          : '—',
    },
    {
      label: 'Cama',
      value: bed ? `${fmt(bed.width)} × ${fmt(bed.depth)} cm` : '—',
    },
    {
      label: 'Apoio Cabeceira',
      value:
        nightstand !== undefined
          ? `${fmt(nightstand.width)} × ${fmt(nightstand.depth)} cm`
          : '—',
    },
    {
      label: 'Armário',
      value: wardrobe
        ? `${fmt(wardrobe.width)} × ${fmt(wardrobe.depth)} cm`
        : '—',
    },
    {
      label: `Bancada (${desk ? fmt(desk.width) : '150'} cm)`,
      value: desk
        ? `${fmt(deskMeta?.mainWidth ?? 100)}×${fmt(deskMeta?.mainDepth ?? 55)} + ${fmt(deskMeta?.extWidth ?? 50)}×${fmt(deskMeta?.extDepth ?? 30)}`
        : '—',
    },
    {
      label: 'Cooktop 2 bocas',
      value: cooktopCounter
        ? `Balcão ${fmt(cooktopCounter.depth)} × ${fmt(cooktopCounter.width)} cm`
        : '—',
    },
  ];

  const errors = issues.filter((issue) => issue.severity === 'error');

  return (
    <footer className="no-print border-t border-slate-200 bg-white px-3 py-2.5 sm:px-4">
      <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-2">
        {errors.length > 0 ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errors.map((issue) => (
              <div key={`${issue.code}-${issue.items.join('-')}`}>
                <span className="font-bold">{issue.code}:</span> {issue.message}
              </div>
            ))}
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-3 lg:grid-cols-6">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2"
            >
              <div className="truncate text-slate-500">{card.label}</div>
              <div className="truncate text-sm font-bold text-slate-900">
                {card.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
