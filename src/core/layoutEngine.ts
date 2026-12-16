import type {
  ComputedClearance,
  DerivedStructure,
  FurnitureSpec,
  ResolvedFurniture,
  ResolvedLayout,
  StructureSpec,
} from './types';

export function deriveStructure(spec: StructureSpec): DerivedStructure {
  const xBathEnd = spec.bathW;
  const xIslandStart = xBathEnd + spec.kitchenW;
  const xIslandEnd = xIslandStart + spec.islandW;
  const xDivWall = xIslandEnd + spec.distToIsland;
  const xEnd = xDivWall + spec.bedroomW;
  const totalW = xEnd;
  const totalH = spec.height;
  const entryDoorY1 = spec.bathTotalH + spec.entryDoor.offsetFromBottom;
  const bathDoorX1 = spec.bathW * spec.bathDoor.startRatio;

  return {
    ...spec,
    totalW,
    totalH,
    xBathEnd,
    xIslandStart,
    xIslandEnd,
    xDivWall,
    xEnd,
    entryCorridorH: totalH - spec.bathTotalH,
    tileSize: spec.bedroomW / spec.floorTileCount,
    xWinMainStart: xDivWall - spec.wallWindow,
    xWinMainEnd: xDivWall - 4,
    bathBoxDepth: Math.round(spec.wallFridgeInternal * 0.4),
    bathDoorX1,
    bathDoorX2: bathDoorX1 + spec.bathDoor.width,
    entryDoorY1,
    entryDoorY2: entryDoorY1 + spec.entryDoor.width,
    bedroomWindowY1: totalH * spec.windows.bedroom.startRatio,
    bedroomWindowY2: totalH * spec.windows.bedroom.endRatio,
  };
}

function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function computeClearances(
  s: DerivedStructure,
  resolved: Record<string, ResolvedFurniture>,
): ComputedClearance[] {
  const clearances: ComputedClearance[] = [];
  const sofa = resolved.sofa;
  const rollingTable = resolved.rollingTable;
  const island = resolved.island;
  const shoeRack = resolved.shoeRack;
  const washer = resolved.washer;
  const cooktopCounter = resolved.cooktopCounter;
  const bed = resolved.bed;
  const desk = resolved.desk;
  const wardrobe = resolved.wardrobe;

  if (rollingTable && sofa) {
    const gap = sofa.x - (rollingTable.x + rollingTable.width);
    const y = Math.min(
      Math.max(rollingTable.y + rollingTable.depth / 2, sofa.y),
      sofa.y + sofa.depth,
    );
    clearances.push({
      id: 'table-sofa',
      label: `Mesa-sofá: ${round(gap)} cm`,
      valueCm: gap,
      x1: rollingTable.x + rollingTable.width,
      y1: y,
      x2: sofa.x,
      y2: y,
      certain: true,
    });
  }

  if (island && rollingTable) {
    const gap = rollingTable.x - (island.x + island.width);
    const y = rollingTable.y + rollingTable.depth / 2;
    clearances.push({
      id: 'island-table',
      label: `Ilha-mesa: ${round(gap)} cm`,
      valueCm: gap,
      x1: island.x + island.width,
      y1: y,
      x2: rollingTable.x,
      y2: y,
      certain: true,
    });
  }

  if (island && sofa) {
    const gap = sofa.x - (island.x + island.width);
    const y = s.totalH - 30;
    clearances.push({
      id: 'island-living',
      label: `Livre: ${round(gap)} cm`,
      valueCm: gap,
      x1: island.x + island.width + 4,
      y1: y,
      x2: sofa.x - 4,
      y2: y,
      certain: true,
    });
  }

  if (island) {
    const passage = s.totalH - (island.y + island.depth);
    const x = island.x + island.width / 2;
    clearances.push({
      id: 'island-passage',
      label: `${round(passage)} cm`,
      valueCm: passage,
      x1: x,
      y1: island.y + island.depth + 5,
      x2: x,
      y2: s.totalH - 5,
      certain: true,
    });
  }

  if (shoeRack) {
    const passage = shoeRack.y - s.bathTotalH;
    const x = shoeRack.x + shoeRack.width / 2 + 20;
    clearances.push({
      id: 'corridor-shoe',
      label: `Passagem livre: ${round(passage)} cm`,
      valueCm: passage,
      x1: x,
      y1: s.bathTotalH + 5,
      x2: x,
      y2: shoeRack.y - 5,
      certain: true,
    });
  }

  if (washer && cooktopCounter) {
    const gap = washer.y - (cooktopCounter.y + cooktopCounter.depth);
    const x = Math.max(washer.x + washer.width, cooktopCounter.x + cooktopCounter.width) + 8;
    clearances.push({
      id: 'kitchen-counter-gap',
      label: `Folga: ${round(gap, 1)} cm`,
      valueCm: gap,
      x1: x,
      y1: cooktopCounter.y + cooktopCounter.depth,
      x2: x,
      y2: washer.y,
      certain: true,
    });
  }

  if (bed && desk) {
    const meta = desk.meta as {
      mainWidth: number;
      mainDepth: number;
      extWidth: number;
      rMain: number;
    };
    const deskMainX = desk.x + meta.extWidth;
    const px1 = bed.x + bed.width;
    const py1 = bed.y;
    const arcCenterX = deskMainX + meta.rMain;
    const arcCenterY = desk.y + meta.mainDepth - meta.rMain;
    const distanceToCenter = Math.hypot(arcCenterX - px1, arcCenterY - py1);
    const passage = distanceToCenter - meta.rMain;
    const ratio = (distanceToCenter - meta.rMain) / distanceToCenter;
    const px2 = px1 + (arcCenterX - px1) * ratio;
    const py2 = py1 + (arcCenterY - py1) * ratio;
    clearances.push({
      id: 'bedroom-passage',
      label: `~${Math.round(passage)} cm`,
      valueCm: passage,
      x1: px1,
      y1: py1,
      x2: px2,
      y2: py2,
      certain: true,
    });
  }

  if (desk && wardrobe) {
    const meta = desk.meta as { mainWidth: number; mainDepth: number; extWidth: number };
    const deskMainX = desk.x + meta.extWidth;
    const freeMiddle = wardrobe.y - (desk.y + meta.mainDepth);
    const x = deskMainX + 10;
    clearances.push({
      id: 'bedroom-center',
      label: `Livre: ${round(freeMiddle)} cm`,
      valueCm: freeMiddle,
      x1: x,
      y1: desk.y + meta.mainDepth + 8,
      x2: x,
      y2: wardrobe.y - 8,
      certain: true,
    });
  }

  return clearances;
}

export function resolveLayout(
  structureSpec: StructureSpec,
  specs: FurnitureSpec[],
): ResolvedLayout {
  const s = deriveStructure(structureSpec);
  const resolved: Record<string, ResolvedFurniture> = {};
  const furniture: ResolvedFurniture[] = [];

  for (const spec of specs) {
    if (resolved[spec.id]) {
      throw new Error(`ID de móvel duplicado: "${spec.id}".`);
    }
    const meta = spec.meta ?? {};
    const position = spec.place({
      structure: s,
      resolved,
      self: { width: spec.width, depth: spec.depth, meta },
    });
    const item: ResolvedFurniture = {
      id: spec.id,
      label: spec.label,
      room: spec.room,
      category: spec.category,
      x: position.x,
      y: position.y,
      width: spec.width,
      depth: spec.depth,
      elevationCm: spec.elevationCm ?? 0,
      heightCm: spec.heightCm,
      color: spec.color,
      allowOverlapWith: spec.allowOverlapWith,
      meta,
    };
    resolved[spec.id] = item;
    furniture.push(item);
  }

  return {
    structure: s,
    furniture,
    byId: resolved,
    clearances: computeClearances(s, resolved),
  };
}
