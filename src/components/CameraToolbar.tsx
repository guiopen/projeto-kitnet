import type { CameraPreset, CameraPresetId } from '../data/cameraPresets';
import type { WallMode } from '../core/types';

interface CameraToolbarProps {
  presets: CameraPreset[];
  activePreset: CameraPresetId;
  onPreset: (id: CameraPresetId) => void;
  wallMode: WallMode;
  onToggleWalls: () => void;
}

export function CameraToolbar({
  presets,
  activePreset,
  onPreset,
  wallMode,
  onToggleWalls,
}: CameraToolbarProps) {
  const tallWalls = wallMode === 'full';

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3">
      <div className="flex items-start justify-end">
        <button
          type="button"
          id="btn-walls"
          onClick={onToggleWalls}
          className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/85 px-3.5 py-2.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-slate-800 active:scale-95"
        >
          <span
            id="walls-dot"
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              tallWalls ? 'bg-sky-400' : 'bg-emerald-400'
            }`}
          />
          <span id="walls-label">
            {tallWalls ? 'Paredes: Reais (2,6 m)' : 'Paredes: Corte (1,1 m)'}
          </span>
        </button>
      </div>

      <nav className="flex justify-center">
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/85 p-1.5 shadow-xl backdrop-blur-md">
          {presets.map((preset) => {
            const active = preset.id === activePreset;
            return (
              <button
                key={preset.id}
                type="button"
                data-view={preset.id}
                onClick={() => onPreset(preset.id)}
                className={`cam-btn whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
