import { describe, expect, it } from 'vitest';
import { furnitureSpecs } from '../src/data/furniture';
import { structure } from '../src/data/structure';
import { resolveLayout } from '../src/core/layoutEngine';
import { validateLayout } from '../src/core/validators';

const layout = resolveLayout(structure, furnitureSpecs);

describe('Kitnet Gui e Nicole — validação geométrica', () => {
  it('total dimensions', () => {
    const s = layout.structure;
    expect(s.totalW).toBe(888);
    expect(s.totalH).toBe(285);
    expect(s.entryCorridorH).toBe(100);
    expect(s.totalH - s.bathTotalH).toBe(100);
    expect(s.tileSize).toBeCloseTo(265 / 9, 6);
  });

  it('kitchen 178cm wall', () => {
    const fridge = layout.byId.fridge;
    const washer = layout.byId.washer;
    const counter = layout.byId.cooktopCounter;
    const used = fridge.depth + structure.applianceGap + washer.depth + counter.depth;
    expect(used).toBeCloseTo(174.7, 5);
    expect(used).toBeLessThanOrEqual(structure.wallFridgeInternal);
    expect(structure.wallFridgeInternal - used).toBeCloseTo(3.3, 5);
    expect(fridge.y - (washer.y + washer.depth)).toBeCloseTo(structure.applianceGap, 5);
  });

  it('bedroom 265cm bottom wall', () => {
    const bed = layout.byId.bed;
    const nightstand = layout.byId.nightstand;
    const wardrobe = layout.byId.wardrobe;
    expect(bed.width + nightstand.width + wardrobe.width).toBe(265);
    expect(bed.x).toBeCloseTo(layout.structure.xDivWall, 5);
    expect(wardrobe.x + wardrobe.width).toBeCloseTo(
      layout.structure.xDivWall + layout.structure.bedroomW,
      5,
    );
  });

  it('living room bridge table spacing', () => {
    const sofa = layout.byId.sofa;
    const table = layout.byId.rollingTable;
    const island = layout.byId.island;
    expect(sofa.x - (table.x + table.width)).toBeCloseTo(20, 5);
    expect(table.x - (island.x + island.width)).toBeCloseTo(53, 5);
    const clearance = layout.clearances.find((c) => c.id === 'table-sofa');
    expect(clearance?.valueCm).toBeCloseTo(20, 5);
    const islandTable = layout.clearances.find((c) => c.id === 'island-table');
    expect(islandTable?.valueCm).toBeCloseTo(53, 5);
  });

  it('bedroom chair margin', () => {
    const desk = layout.byId.desk;
    const chair = layout.byId.deskChair;
    const meta = desk.meta as { mainWidth: number; mainDepth: number; extWidth: number };
    const margin = chair.y - (desk.y + meta.mainDepth);
    expect(margin).toBeCloseTo(10, 5);
    const mainX = desk.x + desk.width - meta.mainWidth;
    const chairCenterX = chair.x + chair.width / 2;
    expect(chairCenterX).toBeCloseTo(mainX + meta.mainWidth / 2, 5);
  });

  it('zero unintended collisions', () => {
    const issues = validateLayout(layout);
    const errors = issues.filter((issue) => issue.severity === 'error');
    expect(errors).toEqual([]);
  });

  it('parametric reactivity', () => {
    const modifiedSpecs = furnitureSpecs.map((spec) =>
      spec.id === 'sofa' ? { ...spec, width: 90 } : spec,
    );
    const modified = resolveLayout(structure, modifiedSpecs);
    const sofa = modified.byId.sofa;
    const table = modified.byId.rollingTable;
    expect(sofa.width).toBe(90);
    expect(sofa.x).toBeCloseTo(layout.structure.xDivWall - 90, 5);
    expect(sofa.x - (table.x + table.width)).toBeCloseTo(20, 5);
    expect(table.x).toBeCloseTo(layout.byId.rollingTable.x - 5, 5);
    expect(table.y + table.depth / 2).toBeCloseTo(sofa.y + sofa.depth / 2, 5);
    expect(
      validateLayout(modified).filter((issue) => issue.severity === 'error'),
    ).toEqual([]);
  });

  it('computed clearances refletem os dados resolvidos', () => {
    const byId = Object.fromEntries(layout.clearances.map((c) => [c.id, c]));
    expect(byId['island-living'].valueCm).toBeCloseTo(128, 5);
    expect(byId['bedroom-center'].valueCm).toBeCloseTo(170, 5);
    expect(byId['corridor-shoe'].valueCm).toBeCloseTo(78, 5);
    expect(byId['kitchen-counter-gap'].valueCm).toBeCloseTo(3.3, 5);
    expect(byId['island-passage'].valueCm).toBeCloseTo(85, 5);
    expect(byId['bedroom-passage'].valueCm).toBeGreaterThan(60);
    expect(byId['bedroom-passage'].valueCm).toBeLessThan(65);
  });
});
