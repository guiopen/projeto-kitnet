import type { ViewMode } from '../core/types';

interface HeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  errorCount: number;
}

const viewModes: Array<{ id: ViewMode; label: string }> = [
  { id: 'split', label: 'Dividido' },
  { id: '2d', label: 'Apenas 2D' },
  { id: '3d', label: 'Apenas 3D' },
];

export function Header({
  viewMode,
  onViewModeChange,
  errorCount,
}: HeaderProps) {
  const valid = errorCount === 0;

  return (
    <header className="no-print border-b border-slate-200 bg-white px-3 py-3 shadow-sm sm:px-4">
      <div className="mx-auto flex w-full max-w-[1800px] flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 5a1 1 0 011-1h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 4v16M3 13h6V4"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold leading-tight text-slate-900 sm:text-lg">
              Kitnet Gui e Nicole — Planta 2D + Maquete 3D
            </h1>
            <p className="truncate text-[11px] text-slate-500 sm:text-xs">
              Largura 2,85 m • SSOT em centímetros • 888 × 285 cm úteis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:flex ${
              valid
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                valid ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            {valid ? 'Layout válido' : `${errorCount} alerta(s)`}
          </span>

          <div className="hidden items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 md:flex">
            {viewModes.map((mode) => {
              const active = mode.id === viewMode;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onViewModeChange(mode.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
