import { useMemo, useState } from 'react';
import type { ResolvedFurniture, ViewMode, WallMode } from './core/types';
import { resolveLayout } from './core/layoutEngine';
import { validateLayout } from './core/validators';
import { furnitureSpecs } from './data/furniture';
import { structure } from './data/structure';
import { Header } from './components/Header';
import { SummaryBar } from './components/SummaryBar';
import { Plan2D } from './views/plan2d/Plan2D';
import { View3D } from './views/view3d/View3D';

function fmt(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1).replace('.', ',');
}

function SelectionBadge({
  item,
  dark,
}: {
  item: ResolvedFurniture;
  dark?: boolean;
}) {
  return (
    <div
      className={`pointer-events-none absolute left-3 top-3 z-20 max-w-[70%] rounded-xl border px-3 py-2 shadow-lg backdrop-blur-md ${
        dark
          ? 'border-sky-400/50 bg-slate-900/85 text-white'
          : 'border-sky-300 bg-white/90 text-slate-900'
      }`}
    >
      <div className="truncate text-xs font-bold">{item.label}</div>
      <div
        className={`text-[11px] ${
          dark ? 'text-sky-200' : 'text-sky-700'
        }`}
      >
        {fmt(item.width)} × {fmt(item.depth)} × {fmt(item.heightCm)} cm (L × P ×
        A)
      </div>
    </div>
  );
}

export default function App() {
  const layout = useMemo(
    () => resolveLayout(structure, furnitureSpecs),
    [],
  );
  const issues = useMemo(() => validateLayout(layout), [layout]);
  const errorCount = issues.filter(
    (issue) => issue.severity === 'error',
  ).length;

  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [mobileTab, setMobileTab] = useState<'2d' | '3d'>('2d');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wallMode, setWallMode] = useState<WallMode>('cut');

  const toggleSelect = (id: string) => {
    setSelectedId((previous) => (previous === id ? null : id));
  };

  const selectedItem = selectedId ? layout.byId[selectedId] ?? null : null;

  const show2d = viewMode === '2d' || viewMode === 'split';
  const show3d = viewMode === '3d' || viewMode === 'split';
  const planVisibility = show2d
    ? viewMode === 'split' && mobileTab === '3d'
      ? 'hidden md:flex'
      : 'flex'
    : 'hidden';
  const view3dVisibility = show3d
    ? viewMode === 'split' && mobileTab === '2d'
      ? 'hidden md:flex'
      : 'flex'
    : 'hidden';

  const mobileActive =
    viewMode === 'split' ? mobileTab : viewMode === '2d' ? '2d' : '3d';

  const handleMobileTab = (tab: '2d' | '3d') => {
    setMobileTab(tab);
    setViewMode(tab);
  };

  return (
    <div className="app-root flex h-screen min-h-0 flex-col bg-slate-100 text-slate-800">
      <Header
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        errorCount={errorCount}
      />

      <div className="no-print flex items-center gap-1 border-b border-slate-200 bg-white px-3 py-1.5 md:hidden">
        <button
          type="button"
          onClick={() => handleMobileTab('2d')}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            mobileActive === '2d'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          Planta 2D
        </button>
        <button
          type="button"
          onClick={() => handleMobileTab('3d')}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            mobileActive === '3d'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          Maquete 3D
        </button>
      </div>

      <main
        className={`app-main grid min-h-0 flex-1 gap-2 p-2 sm:gap-3 sm:p-3 ${
          viewMode === 'split' ? 'md:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        <section
          className={`plan-panel bg-grid-light relative min-h-[280px] overflow-hidden rounded-2xl border border-slate-300 shadow-sm ${planVisibility}`}
        >
          <Plan2D
            layout={layout}
            selectedId={selectedId}
            onSelect={toggleSelect}
          />
          {selectedItem ? <SelectionBadge item={selectedItem} /> : null}
        </section>

        <section
          className={`view3d-panel no-print relative min-h-[320px] overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-sm ${view3dVisibility}`}
        >
          <View3D
            layout={layout}
            selectedId={selectedId}
            onSelect={toggleSelect}
            wallMode={wallMode}
            onToggleWalls={() =>
              setWallMode((mode) => (mode === 'cut' ? 'full' : 'cut'))
            }
          />
          {selectedItem ? <SelectionBadge item={selectedItem} dark /> : null}
        </section>
      </main>

      <SummaryBar layout={layout} issues={issues} />
    </div>
  );
}
