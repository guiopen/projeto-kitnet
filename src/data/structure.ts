import type { StructureSpec } from '../core/types';

export const structure: StructureSpec = {
  height: 285,
  bathW: 175,
  kitchenW: 150,
  islandW: 85,
  islandD: 200,
  distToIsland: 213,
  bedroomW: 265,
  wallFridgeInternal: 178,
  wallThick: 7,
  bathTotalH: 185,
  wallDivRoom: 193,
  doorRoom: 92,
  wallWindow: 283,
  windowSill: 76,
  ceilingH: 260,
  cutWallH: 110,
  outerWallThick: 10,
  floorTileCount: 9,
  applianceGap: 4,
  muretWidth: 68,
  muretHeight: 110,
  entryDoor: {
    width: 80,
    height: 210,
    offsetFromBottom: 10,
  },
  bathDoor: {
    width: 70,
    height: 210,
    startRatio: 0.25,
  },
  roomDoor: {
    width: 92,
    height: 210,
  },
  windows: {
    bath: {
      offsetFromBathEnd: 65,
      width: 45,
      sill: 150,
      top: 220,
    },
    kitchen: {
      offsetFromBathStart: 18,
      width: 47,
      sill: 110,
      top: 220,
    },
    living: {
      sill: 76,
      top: 225,
    },
    bedroom: {
      startRatio: 0.28,
      endRatio: 0.7,
      sill: 90,
      top: 220,
    },
  },
};
