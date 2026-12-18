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
    const used = counter.depth + structure.applianceGap + washer.depth + structure.applianceGap + fridge.depth;
    expect(used).toBeCloseTo(175, 5);
    expect(used).toBeLessThanOrEqual(structure.wallFridgeInternal);
    expect(structure.wallFridgeInternal - used).toBeCloseTo(structure.fridgeSideMargin, 5);
    expect(fridge.x - layout.structure.xBathEnd).toBeCloseTo(structure.fridgeBackMargin, 5);
    expect(washer.x - layout.structure.xBathEnd).toBeCloseTo(structure.washerBackMargin, 5);
    expect(fridge.y - (washer.y + washer.depth)).toBeCloseTo(structure.applianceGap, 5);
    expect(washer.y - (counter.y + counter.depth)).toBeCloseTo(structure.applianceGap, 5);
  });

  it('cooktop na bancada com margem de 10 cm', () => {
    const island = layout.byId.island;
    const cooktop = island.meta.cooktop as {
      widthX: number;
      depthY: number;
      marginFromEnd: number;
    };
    const ctX = island.x + (island.width - cooktop.widthX) / 2;
    const ctY =
      island.y + island.depth - cooktop.marginFromEnd - cooktop.depthY;
    expect(island.y + island.depth - (ctY + cooktop.depthY)).toBeCloseTo(10, 5);
    expect(ctX).toBeGreaterThanOrEqual(island.x);
    expect(ctX + cooktop.widthX).toBeLessThanOrEqual(island.x + island.width);
    expect(cooktop.widthX).toBeGreaterThan(cooktop.depthY);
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
    expect(sofa.x - (table.x + table.width)).toBeCloseTo(-20, 5);
    expect(table.x - (island.x + island.width)).toBeCloseTo(93, 5);
    const clearance = layout.clearances.find((c) => c.id === 'table-sofa');
    expect(clearance?.valueCm).toBeCloseTo(-20, 5);
    const islandTable = layout.clearances.find((c) => c.id === 'island-table');
    expect(islandTable?.valueCm).toBeCloseTo(93, 5);
  });

  it('kitchen countertop na altura da ilha com micro-ondas e air fryer', () => {
    const top = layout.byId.kitchenCountertop;
    const island = layout.byId.island;
    const washer = layout.byId.washer;
    const gaveteiro = layout.byId.cooktopCounter;
    const microwave = layout.byId.microwave;
    const airFryer = layout.byId.airFryer;
    expect(top.elevationCm + top.heightCm).toBeCloseTo(island.heightCm, 5);
    expect(gaveteiro.category).toBe('movel');
    expect(gaveteiro.heightCm).toBeCloseTo(88, 5);
    expect(top.x).toBeLessThanOrEqual(Math.min(washer.x, gaveteiro.x));
    expect(top.y).toBeLessThanOrEqual(Math.min(washer.y, gaveteiro.y));
    expect(top.x + top.width).toBeGreaterThanOrEqual(
      Math.max(washer.x + washer.width, gaveteiro.x + gaveteiro.width),
    );
    expect(top.y + top.depth).toBeGreaterThanOrEqual(
      Math.max(washer.y + washer.depth, gaveteiro.y + gaveteiro.depth),
    );
    for (const appliance of [microwave, airFryer]) {
      expect(appliance.elevationCm).toBeCloseTo(island.heightCm, 5);
      expect(appliance.x).toBeGreaterThanOrEqual(top.x);
      expect(appliance.y).toBeGreaterThanOrEqual(top.y);
      expect(appliance.x + appliance.width).toBeLessThanOrEqual(top.x + top.width);
      expect(appliance.y + appliance.depth).toBeLessThanOrEqual(top.y + top.depth);
    }
  });

  it('bedroom chair margin', () => {
    const desk = layout.byId.desk;
    const chair = layout.byId.deskChair;
    expect(desk.width).toBeCloseTo(120, 5);
    expect(desk.depth).toBeCloseTo(45, 5);
    const margin = chair.y - (desk.y + desk.depth);
    expect(margin).toBeCloseTo(10, 5);
    const chairCenterX = chair.x + chair.width / 2;
    expect(chairCenterX).toBeCloseTo(desk.x + desk.width / 2, 5);
  });

  it('sapateira mais baixa e estreita, deslocada para o banheiro', () => {
    const rack = layout.byId.shoeRack;
    expect(rack.depth).toBeCloseTo(22, 5);
    expect(rack.width).toBeCloseTo((85 * 2) / 3, 5);
    expect(rack.heightCm).toBeCloseTo(95 / 2, 5);
    const previousLeft =
      layout.structure.xBathEnd + structure.muretWidth - 85;
    expect(rack.x).toBeCloseTo(previousLeft - 10, 5);
    expect(rack.y).toBeCloseTo(
      layout.structure.totalH - rack.depth,
      5,
    );
    expect(rack.x + rack.width).toBeLessThan(
      layout.structure.xBathEnd + structure.muretWidth,
    );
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
    expect(sofa.x - (table.x + table.width)).toBeCloseTo(-20, 5);
    expect(table.x).toBeCloseTo(layout.byId.rollingTable.x - 5, 5);
    expect(table.y + table.depth / 2).toBeCloseTo(sofa.y + sofa.depth / 2, 5);
    expect(
      validateLayout(modified).filter((issue) => issue.severity === 'error'),
    ).toEqual([]);
  });

  it('computed clearances refletem os dados resolvidos', () => {
    const byId = Object.fromEntries(layout.clearances.map((c) => [c.id, c]));
    expect(byId['island-living'].valueCm).toBeCloseTo(128, 5);
    expect(byId['bedroom-center'].valueCm).toBeCloseTo(180, 5);
    expect(byId['corridor-shoe'].valueCm).toBeCloseTo(78, 5);
    expect(byId['kitchen-counter-gap'].valueCm).toBeCloseTo(5, 5);
    expect(byId['island-passage'].valueCm).toBeCloseTo(85, 5);
    expect(byId['bedroom-passage'].valueCm).toBeGreaterThan(55);
    expect(byId['bedroom-passage'].valueCm).toBeLessThan(60);
  });
});
