export type Certainty = 'confirmed' | 'estimated';

export type ViewMode = '2d' | '3d';

export type RoomId = 'banheiro' | 'corredor' | 'cozinha' | 'sala' | 'quarto';

export type FurnitureCategory = 'fixo' | 'eletrodomestico' | 'movel' | 'decoracao';

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  depth: number;
}

export interface EntryDoorSpec {
  width: number;
  height: number;
  offsetFromBottom: number;
}

export interface BathDoorSpec {
  width: number;
  height: number;
  startRatio: number;
}

export interface RoomDoorSpec {
  width: number;
  height: number;
}

export interface WindowSpec {
  sill: number;
  top: number;
}

export interface BathWindowSpec extends WindowSpec {
  offsetFromBathEnd: number;
  width: number;
}

export interface KitchenWindowSpec extends WindowSpec {
  offsetFromBathStart: number;
  width: number;
}

export interface BedroomWindowSpec extends WindowSpec {
  startRatio: number;
  endRatio: number;
}

export interface WindowsSpec {
  bath: BathWindowSpec;
  kitchen: KitchenWindowSpec;
  living: WindowSpec;
  bedroom: BedroomWindowSpec;
}

export interface StructureSpec {
  height: number;
  bathW: number;
  kitchenW: number;
  islandW: number;
  islandD: number;
  distToIsland: number;
  bedroomW: number;
  wallFridgeInternal: number;
  wallThick: number;
  bathTotalH: number;
  wallDivRoom: number;
  doorRoom: number;
  wallWindow: number;
  windowSill: number;
  ceilingH: number;
  cutWallH: number;
  outerWallThick: number;
  floorTileCount: number;
  applianceGap: number;
  fridgeBackMargin: number;
  fridgeSideMargin: number;
  washerBackMargin: number;
  muretWidth: number;
  entryDoor: EntryDoorSpec;
  bathDoor: BathDoorSpec;
  roomDoor: RoomDoorSpec;
  windows: WindowsSpec;
}

export interface DerivedStructure extends StructureSpec {
  totalW: number;
  totalH: number;
  xBathEnd: number;
  xIslandStart: number;
  xIslandEnd: number;
  xDivWall: number;
  xEnd: number;
  entryCorridorH: number;
  tileSize: number;
  xWinMainStart: number;
  xWinMainEnd: number;
  bathBoxDepth: number;
  bathDoorX1: number;
  bathDoorX2: number;
  entryDoorY1: number;
  entryDoorY2: number;
  bedroomWindowY1: number;
  bedroomWindowY2: number;
}

export interface ResolvedFurniture extends Rect2D {
  id: string;
  label: string;
  room: RoomId;
  category: FurnitureCategory;
  elevationCm: number;
  heightCm: number;
  color: string;
  allowOverlapWith?: string[];
  meta: Record<string, unknown>;
}

export interface PlacementContext {
  structure: DerivedStructure;
  resolved: Record<string, ResolvedFurniture>;
  self: {
    width: number;
    depth: number;
    meta: Record<string, unknown>;
  };
}

export type PlacementFn = (ctx: PlacementContext) => { x: number; y: number };

export interface FurnitureSpec {
  id: string;
  label: string;
  room: RoomId;
  category: FurnitureCategory;
  width: number;
  depth: number;
  elevationCm?: number;
  heightCm: number;
  color: string;
  allowOverlapWith?: string[];
  meta?: Record<string, unknown>;
  place: PlacementFn;
}

export interface ComputedClearance {
  id: string;
  label: string;
  valueCm: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  certain: boolean;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  items: string[];
}

export interface ResolvedLayout {
  structure: DerivedStructure;
  furniture: ResolvedFurniture[];
  byId: Record<string, ResolvedFurniture>;
  clearances: ComputedClearance[];
}
