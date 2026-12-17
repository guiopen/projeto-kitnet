import { useMemo, useState } from 'react';
import type { ViewMode } from './core/types';
import { resolveLayout } from './core/layoutEngine';
import { furnitureSpecs } from './data/furniture';
import { structure } from './data/structure';
import { Plan2D } from './views/plan2d/Plan2D';
import { View3D } from './views/view3d/View3D';

const tabs: Array<{ id: ViewMode; label: string }> = [
  { id: '2d', label: 'Planta 2D' },
  { id: '3d', label: 'Explorar 3D' },
];

export default function App() {
  const layout = useMemo(
    () => resolveLayout(structure, furnitureSpecs),
    [],
  );
  const [viewMode, setViewMode] = useState<ViewMode>('2d');

  return (
    <div className="app-root flex h-screen min-h-0 flex-col bg-slate-100">
      <nav className="no-print flex shrink-0 items-center justify-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5">
        {tabs.map((tab) => {
          const active = tab.id === viewMode;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <main className="app-main min-h-0 flex-1">
        {viewMode === '2d' ? (
          <section className="plan-panel bg-grid-light relative h-full w-full overflow-hidden">
            <Plan2D layout={layout} />
          </section>
        ) : (
          <section className="view3d-panel no-print relative h-full w-full overflow-hidden bg-slate-900">
            <View3D layout={layout} />
          </section>
        )}
      </main>
    </div>
  );
}
