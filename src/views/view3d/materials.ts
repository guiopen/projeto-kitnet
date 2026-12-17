import * as THREE from 'three';
import type { DerivedStructure } from '../../core/types';
import {
  getSceneTextures,
  makeFabricTextures,
  makeSinkBowlTexture,
  type FabricTextures,
  type WoodTextures,
} from './textures';

function configureRepeat(
  textures: { map: THREE.Texture; bump: THREE.Texture },
  rx: number,
  ry: number,
): void {
  for (const texture of [textures.map, textures.bump]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(rx, ry);
    texture.needsUpdate = true;
  }
}

function rotatedClone(texture: THREE.Texture): THREE.Texture {
  const clone = texture.clone();
  clone.center.set(0.5, 0.5);
  clone.rotation = Math.PI / 2;
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.needsUpdate = true;
  return clone;
}

function fabricMaterial(
  color: string,
  seed: number,
  options: { roughness?: number; repeat?: number } = {},
): { material: THREE.MeshStandardMaterial; textures: FabricTextures } {
  const textures = makeFabricTextures(color, seed);
  const repeat = options.repeat ?? 4;
  configureRepeat(textures, repeat, repeat);
  const material = new THREE.MeshStandardMaterial({
    map: textures.map,
    bumpMap: textures.bump,
    bumpScale: 0.035,
    roughness: options.roughness ?? 0.93,
    metalness: 0,
  });
  return { material, textures };
}

function woodMaterial(
  wood: WoodTextures,
  horizontal = false,
): THREE.MeshStandardMaterial {
  const map = horizontal ? rotatedClone(wood.map) : wood.map;
  const bumpMap = horizontal ? rotatedClone(wood.bump) : wood.bump;
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.03,
    roughness: 0.58,
    metalness: 0,
  });
}

export interface SceneMaterials {
  wall: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  baseboard: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  doorCream: THREE.MeshStandardMaterial;
  doorPanel: THREE.MeshStandardMaterial;

  glass: THREE.MeshPhysicalMaterial;
  glassFrosted: THREE.MeshPhysicalMaterial;
  glassShower: THREE.MeshPhysicalMaterial;
  glassLouvers: THREE.MeshPhysicalMaterial;
  mirror: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  inox: THREE.MeshStandardMaterial;
  metalBlack: THREE.MeshStandardMaterial;
  metalDark: THREE.MeshStandardMaterial;
  fridgeGray: THREE.MeshPhysicalMaterial;
  whiteEnamel: THREE.MeshPhysicalMaterial;
  whitePlastic: THREE.MeshStandardMaterial;
  aluminumWhite: THREE.MeshStandardMaterial;
  blackPlastic: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  screen: THREE.MeshStandardMaterial;

  floorMain: THREE.MeshPhysicalMaterial;
  floorBath: THREE.MeshPhysicalMaterial;
  graniteDark: THREE.MeshPhysicalMaterial;
  graniteBath: THREE.MeshPhysicalMaterial;
  sinkBowl: THREE.MeshStandardMaterial;
  kitchenTile: THREE.MeshPhysicalMaterial;
  islandTile: THREE.MeshPhysicalMaterial;
  bathTile: THREE.MeshPhysicalMaterial;
  borderTile: THREE.MeshStandardMaterial;

  woodOak: THREE.MeshStandardMaterial;
  woodOakH: THREE.MeshStandardMaterial;
  woodHoney: THREE.MeshStandardMaterial;
  woodHoneyH: THREE.MeshStandardMaterial;
  woodMahogany: THREE.MeshStandardMaterial;
  woodWalnut: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;

  fabricSofa: THREE.MeshStandardMaterial;
  fabricSofaCushion: THREE.MeshStandardMaterial;
  fabricPillow: THREE.MeshStandardMaterial;
  fabricBlanket: THREE.MeshStandardMaterial;
  fabricSheet: THREE.MeshStandardMaterial;
  fabricPillowWhite: THREE.MeshStandardMaterial;
  fabricChair: THREE.MeshStandardMaterial;
  voile: THREE.MeshPhysicalMaterial;
  woven: THREE.MeshStandardMaterial;

  lampGlass: THREE.MeshStandardMaterial;
  bulbWarm: THREE.MeshStandardMaterial;
  leafGreen: THREE.MeshStandardMaterial;
  leafLight: THREE.MeshStandardMaterial;
  leafDark: THREE.MeshStandardMaterial;
  potWhite: THREE.MeshStandardMaterial;
  potTerracotta: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  tableMustard: THREE.MeshPhysicalMaterial;
  mirrorFrameDark: THREE.MeshStandardMaterial;

  exteriorSky: THREE.MeshBasicMaterial;
  exteriorFacadePeeling: THREE.MeshStandardMaterial;
  exteriorWallCream: THREE.MeshStandardMaterial;
  exteriorWallWhite: THREE.MeshStandardMaterial;
  exteriorConcrete: THREE.MeshStandardMaterial;
  exteriorSidewalk: THREE.MeshStandardMaterial;
  exteriorBluePaint: THREE.MeshStandardMaterial;
  exteriorGround: THREE.MeshStandardMaterial;
  exteriorGravel: THREE.MeshStandardMaterial;
  exteriorAsphalt: THREE.MeshStandardMaterial;
  exteriorTrimWhite: THREE.MeshStandardMaterial;
  exteriorShutterWhite: THREE.MeshStandardMaterial;
  exteriorLouverPanel: THREE.MeshStandardMaterial;
  exteriorWindowGlass: THREE.MeshStandardMaterial;
  exteriorMetalDark: THREE.MeshStandardMaterial;
  exteriorACUnit: THREE.MeshStandardMaterial;
  exteriorRedCar: THREE.MeshPhysicalMaterial;
  exteriorCarGlass: THREE.MeshStandardMaterial;
  exteriorCarTrim: THREE.MeshStandardMaterial;
  exteriorTire: THREE.MeshStandardMaterial;
  exteriorBark: THREE.MeshStandardMaterial;
  exteriorPalmBark: THREE.MeshStandardMaterial;
  exteriorLeafBright: THREE.MeshStandardMaterial;
  exteriorLeafMid: THREE.MeshStandardMaterial;
  exteriorLeafDark: THREE.MeshStandardMaterial;
  exteriorLeafCard: THREE.MeshStandardMaterial;
  exteriorPalmFrond: THREE.MeshStandardMaterial;
  exteriorPalmFrondDry: THREE.MeshStandardMaterial;
  exteriorRoofTile: THREE.MeshStandardMaterial;
}

let cachedMaterials: SceneMaterials | null = null;
let cachedKey = '';

export function getSceneMaterials(s: DerivedStructure): SceneMaterials {
  const key = `${s.totalW}:${s.totalH}:${s.tileSize}:${s.bathW}:${s.wallFridgeInternal}`;
  if (cachedMaterials && cachedKey === key) return cachedMaterials;

  const t = getSceneTextures(s);
  configureRepeat(t.graniteDark, 2, 2);
  configureRepeat(t.graniteBath, 1.5, 1.5);
  configureRepeat(t.woodOak, 1, 1);
  configureRepeat(t.woodHoney, 1, 1);
  configureRepeat(t.concreteSlab, 28, 3);
  configureRepeat(t.concreteClean, 2, 2);
  configureRepeat(t.gravel, 12, 4);
  configureRepeat(t.asphalt, 10, 3);
  configureRepeat(t.gardenGround, 48, 48);
  configureRepeat(t.foliageBright, 2, 2);
  configureRepeat(t.foliageMid, 2, 2);
  configureRepeat(t.foliageDark, 2, 2);
  configureRepeat(t.palmBark, 1, 4);
  configureRepeat(t.bark, 1, 2);
  configureRepeat(t.creamExterior, 2, 3);
  configureRepeat(t.whiteExterior, 4, 1);
  configureRepeat(t.bluePaintExterior, 3, 1);

  const sofa = fabricMaterial('#4c5772', 71, { repeat: 5 });
  const sofaCushion = fabricMaterial('#58637f', 72, { repeat: 4 });
  const pillow = fabricMaterial('#c2aa85', 73, { repeat: 3 });
  const blanket = fabricMaterial('#3d4964', 74, { repeat: 4 });
  const sheet = fabricMaterial('#ece8e0', 75, { repeat: 5 });
  const pillowWhite = fabricMaterial('#f3f0ea', 76, { repeat: 3 });
  const chair = fabricMaterial('#3a3f46', 77, { repeat: 4 });

  const wall = new THREE.MeshStandardMaterial({
    map: t.wall.map,
    bumpMap: t.wall.bump,
    bumpScale: 0.025,
    roughness: 0.93,
    metalness: 0,
  });
  const ceiling = new THREE.MeshStandardMaterial({
    map: t.ceiling.map,
    bumpMap: t.ceiling.bump,
    bumpScale: 0.015,
    roughness: 0.95,
    metalness: 0,
  });

  const materials: SceneMaterials = {
    wall,
    ceiling,
    baseboard: new THREE.MeshStandardMaterial({
      color: 0xf2efe9,
      roughness: 0.42,
      metalness: 0,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0xf0ede7,
      roughness: 0.38,
      metalness: 0,
    }),
    doorCream: new THREE.MeshStandardMaterial({
      color: 0xe9e3d8,
      roughness: 0.48,
      metalness: 0,
    }),
    doorPanel: new THREE.MeshStandardMaterial({
      color: 0xded7ca,
      roughness: 0.52,
      metalness: 0,
    }),

    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdcebee,
      transparent: true,
      opacity: 0.14,
      roughness: 0.03,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    glassFrosted: new THREE.MeshPhysicalMaterial({
      color: 0xdfe8e6,
      transparent: true,
      opacity: 0.52,
      roughness: 0.55,
      metalness: 0,
      clearcoat: 0.4,
      envMapIntensity: 0.8,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    glassShower: new THREE.MeshPhysicalMaterial({
      color: 0xd8e9e6,
      transparent: true,
      opacity: 0.2,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    glassLouvers: new THREE.MeshPhysicalMaterial({
      color: 0xd2e2e6,
      transparent: true,
      opacity: 0.56,
      roughness: 0.28,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0xd7dde2,
      roughness: 0.05,
      metalness: 1,
      envMapIntensity: 1.6,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe3e6e9,
      roughness: 0.12,
      metalness: 1,
      envMapIntensity: 1.35,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xb9bec2,
      roughness: 0.32,
      metalness: 0.92,
      envMapIntensity: 1.1,
    }),
    inox: new THREE.MeshStandardMaterial({
      color: 0xc6cbcf,
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: 1.15,
    }),
    metalBlack: new THREE.MeshStandardMaterial({
      color: 0x17191c,
      roughness: 0.42,
      metalness: 0.65,
      envMapIntensity: 0.9,
    }),
    metalDark: new THREE.MeshStandardMaterial({
      color: 0x2a2d31,
      roughness: 0.4,
      metalness: 0.72,
      envMapIntensity: 0.9,
    }),
    fridgeGray: new THREE.MeshPhysicalMaterial({
      color: 0xaeb3b7,
      roughness: 0.34,
      metalness: 0.62,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.1,
    }),
    whiteEnamel: new THREE.MeshPhysicalMaterial({
      color: 0xf2f2ef,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1,
    }),
    whitePlastic: new THREE.MeshStandardMaterial({
      color: 0xeeece7,
      roughness: 0.48,
      metalness: 0,
    }),
    aluminumWhite: new THREE.MeshStandardMaterial({
      color: 0xf1f2f0,
      roughness: 0.34,
      metalness: 0.32,
      envMapIntensity: 0.75,
    }),
    blackPlastic: new THREE.MeshStandardMaterial({
      color: 0x141619,
      roughness: 0.46,
      metalness: 0.15,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x121314,
      roughness: 0.9,
      metalness: 0,
    }),
    screen: new THREE.MeshPhysicalMaterial({
      color: 0x05070a,
      roughness: 0.12,
      metalness: 0.65,
      clearcoat: 0.8,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.1,
    }),

    floorMain: new THREE.MeshPhysicalMaterial({
      map: t.floorMain.map,
      bumpMap: t.floorMain.bump,
      bumpScale: 0.045,
      color: 0xe5ddd1,
      roughness: 0.5,
      metalness: 0,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.6,
    }),
    floorBath: new THREE.MeshPhysicalMaterial({
      map: t.floorBath.map,
      bumpMap: t.floorBath.bump,
      bumpScale: 0.02,
      color: 0xd2d7da,
      roughness: 0.28,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.8,
    }),
    graniteDark: new THREE.MeshPhysicalMaterial({
      map: t.graniteDark.map,
      bumpMap: t.graniteDark.bump,
      bumpScale: 0.015,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.7,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1,
    }),
    graniteBath: new THREE.MeshPhysicalMaterial({
      map: t.graniteBath.map,
      bumpMap: t.graniteBath.bump,
      bumpScale: 0.018,
      roughness: 0.26,
      metalness: 0.08,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.9,
    }),
    sinkBowl: new THREE.MeshStandardMaterial({
      map: makeSinkBowlTexture(),
      roughness: 0.24,
      metalness: 0.82,
      envMapIntensity: 1.15,
    }),
    kitchenTile: new THREE.MeshPhysicalMaterial({
      map: t.kitchenTile.map,
      bumpMap: t.kitchenTile.bump,
      bumpScale: 0.03,
      roughness: 0.3,
      metalness: 0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.85,
    }),
    islandTile: new THREE.MeshPhysicalMaterial({
      map: t.islandTile.map,
      bumpMap: t.islandTile.bump,
      bumpScale: 0.03,
      roughness: 0.3,
      metalness: 0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.85,
    }),
    bathTile: new THREE.MeshPhysicalMaterial({
      map: t.bathTile.map,
      bumpMap: t.bathTile.bump,
      bumpScale: 0.02,
      color: 0xbfc9d0,
      roughness: 0.3,
      metalness: 0,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.65,
    }),
    borderTile: new THREE.MeshStandardMaterial({
      map: t.border,
      roughness: 0.36,
      metalness: 0,
      envMapIntensity: 0.7,
    }),

    woodOak: woodMaterial(t.woodOak),
    woodOakH: woodMaterial(t.woodOak, true),
    woodHoney: woodMaterial(t.woodHoney),
    woodHoneyH: woodMaterial(t.woodHoney, true),
    woodMahogany: woodMaterial(t.woodMahogany),
    woodWalnut: woodMaterial(t.woodWalnut),
    woodDark: new THREE.MeshStandardMaterial({
      map: t.woodWalnut.map,
      bumpMap: t.woodWalnut.bump,
      bumpScale: 0.025,
      color: 0x8a7561,
      roughness: 0.55,
      metalness: 0,
    }),

    fabricSofa: sofa.material,
    fabricSofaCushion: sofaCushion.material,
    fabricPillow: pillow.material,
    fabricBlanket: blanket.material,
    fabricSheet: sheet.material,
    fabricPillowWhite: pillowWhite.material,
    fabricChair: chair.material,
    voile: new THREE.MeshPhysicalMaterial({
      map: t.voile,
      color: 0xfbf7f0,
      roughness: 0.94,
      metalness: 0,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 0.35,
    }),
    woven: new THREE.MeshStandardMaterial({
      map: t.woven,
      bumpMap: t.woven,
      bumpScale: 0.2,
      roughness: 0.85,
      metalness: 0,
    }),

    lampGlass: new THREE.MeshStandardMaterial({
      color: 0xfff3df,
      emissive: 0xffd49a,
      emissiveIntensity: 1.45,
      roughness: 0.35,
      metalness: 0,
    }),
    bulbWarm: new THREE.MeshStandardMaterial({
      color: 0xfff6e6,
      emissive: 0xffd08a,
      emissiveIntensity: 2.5,
      roughness: 0.25,
      metalness: 0,
    }),
    leafGreen: new THREE.MeshStandardMaterial({
      color: 0x3d6b3a,
      roughness: 0.62,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
    leafLight: new THREE.MeshStandardMaterial({
      color: 0x6e9b57,
      roughness: 0.6,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
    leafDark: new THREE.MeshStandardMaterial({
      color: 0x274a2a,
      roughness: 0.66,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
    potWhite: new THREE.MeshStandardMaterial({
      color: 0xe9e6df,
      roughness: 0.38,
      metalness: 0,
    }),
    potTerracotta: new THREE.MeshStandardMaterial({
      color: 0xb36542,
      roughness: 0.72,
      metalness: 0,
    }),
    soil: new THREE.MeshStandardMaterial({
      color: 0x3a2a1d,
      roughness: 0.95,
      metalness: 0,
    }),
    tableMustard: new THREE.MeshPhysicalMaterial({
      color: 0xc2921f,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.7,
    }),
    mirrorFrameDark: new THREE.MeshStandardMaterial({
      map: t.woodMahogany.map,
      roughness: 0.42,
      metalness: 0,
      color: 0xffffff,
    }),

    exteriorSky: new THREE.MeshBasicMaterial({
      map: t.exteriorSky,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
    exteriorFacadePeeling: new THREE.MeshStandardMaterial({
      map: t.peelingFacade.map,
      bumpMap: t.peelingFacade.bump,
      bumpScale: 0.045,
      roughness: 0.95,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.peelingFacade.map,
      emissiveIntensity: 0.14,
    }),
    exteriorWallCream: new THREE.MeshStandardMaterial({
      map: t.creamExterior.map,
      bumpMap: t.creamExterior.bump,
      bumpScale: 0.025,
      roughness: 0.92,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.creamExterior.map,
      emissiveIntensity: 0.12,
    }),
    exteriorWallWhite: new THREE.MeshStandardMaterial({
      map: t.whiteExterior.map,
      bumpMap: t.whiteExterior.bump,
      bumpScale: 0.02,
      roughness: 0.88,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.whiteExterior.map,
      emissiveIntensity: 0.12,
    }),
    exteriorConcrete: new THREE.MeshStandardMaterial({
      map: t.concreteClean.map,
      bumpMap: t.concreteClean.bump,
      bumpScale: 0.03,
      roughness: 0.93,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.concreteClean.map,
      emissiveIntensity: 0.09,
    }),
    exteriorSidewalk: new THREE.MeshStandardMaterial({
      map: t.concreteSlab.map,
      bumpMap: t.concreteSlab.bump,
      bumpScale: 0.035,
      roughness: 0.94,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.concreteSlab.map,
      emissiveIntensity: 0.08,
    }),
    exteriorBluePaint: new THREE.MeshStandardMaterial({
      map: t.bluePaintExterior.map,
      bumpMap: t.bluePaintExterior.bump,
      bumpScale: 0.02,
      roughness: 0.58,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.bluePaintExterior.map,
      emissiveIntensity: 0.08,
    }),
    exteriorGround: new THREE.MeshStandardMaterial({
      map: t.gardenGround.map,
      bumpMap: t.gardenGround.bump,
      bumpScale: 0.05,
      roughness: 0.97,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.gardenGround.map,
      emissiveIntensity: 0.05,
    }),
    exteriorGravel: new THREE.MeshStandardMaterial({
      map: t.gravel.map,
      bumpMap: t.gravel.bump,
      bumpScale: 0.05,
      roughness: 0.96,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.gravel.map,
      emissiveIntensity: 0.07,
    }),
    exteriorAsphalt: new THREE.MeshStandardMaterial({
      map: t.asphalt.map,
      bumpMap: t.asphalt.bump,
      bumpScale: 0.04,
      roughness: 0.95,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.asphalt.map,
      emissiveIntensity: 0.05,
    }),
    exteriorTrimWhite: new THREE.MeshStandardMaterial({
      color: 0xf0f1ec,
      roughness: 0.42,
      metalness: 0.05,
      emissive: 0x4a4a46,
      emissiveIntensity: 0.35,
    }),
    exteriorShutterWhite: new THREE.MeshStandardMaterial({
      color: 0xe2e5e0,
      roughness: 0.62,
      metalness: 0.04,
      emissive: 0x3d3f3d,
      emissiveIntensity: 0.28,
    }),
    exteriorLouverPanel: new THREE.MeshStandardMaterial({
      map: t.louverPanel.map,
      bumpMap: t.louverPanel.bump,
      bumpScale: 0.035,
      roughness: 0.55,
      metalness: 0.04,
      emissive: 0xffffff,
      emissiveMap: t.louverPanel.map,
      emissiveIntensity: 0.08,
    }),
    exteriorWindowGlass: new THREE.MeshStandardMaterial({
      color: 0x172730,
      roughness: 0.14,
      metalness: 0.62,
      envMapIntensity: 1.25,
      emissive: 0x0d161c,
      emissiveIntensity: 0.25,
    }),
    exteriorMetalDark: new THREE.MeshStandardMaterial({
      color: 0x30363a,
      roughness: 0.5,
      metalness: 0.55,
      emissive: 0x101315,
      emissiveIntensity: 0.28,
    }),
    exteriorACUnit: new THREE.MeshStandardMaterial({
      color: 0xd3d5cf,
      roughness: 0.68,
      metalness: 0.05,
      emissive: 0x424440,
      emissiveIntensity: 0.28,
    }),
    exteriorRedCar: new THREE.MeshPhysicalMaterial({
      color: 0xb3212c,
      roughness: 0.26,
      metalness: 0.32,
      clearcoat: 0.8,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1,
      emissive: 0x3a0a0e,
      emissiveIntensity: 0.22,
    }),
    exteriorCarGlass: new THREE.MeshStandardMaterial({
      color: 0x0f161c,
      roughness: 0.1,
      metalness: 0.78,
      envMapIntensity: 1.3,
      side: THREE.DoubleSide,
    }),
    exteriorCarTrim: new THREE.MeshStandardMaterial({
      color: 0x1c1f21,
      roughness: 0.62,
      metalness: 0.25,
    }),
    exteriorTire: new THREE.MeshStandardMaterial({
      color: 0x131415,
      roughness: 0.94,
      metalness: 0,
    }),
    exteriorBark: new THREE.MeshStandardMaterial({
      map: t.bark.map,
      bumpMap: t.bark.bump,
      bumpScale: 0.06,
      color: 0xb8a898,
      roughness: 0.95,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.bark.map,
      emissiveIntensity: 0.02,
    }),
    exteriorPalmBark: new THREE.MeshStandardMaterial({
      map: t.palmBark.map,
      bumpMap: t.palmBark.bump,
      bumpScale: 0.06,
      roughness: 0.92,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.palmBark.map,
      emissiveIntensity: 0.05,
    }),
    exteriorLeafBright: new THREE.MeshStandardMaterial({
      map: t.foliageBright.map,
      bumpMap: t.foliageBright.bump,
      bumpScale: 0.035,
      roughness: 0.78,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.foliageBright.map,
      emissiveIntensity: 0.07,
    }),
    exteriorLeafMid: new THREE.MeshStandardMaterial({
      map: t.foliageMid.map,
      bumpMap: t.foliageMid.bump,
      bumpScale: 0.035,
      roughness: 0.8,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.foliageMid.map,
      emissiveIntensity: 0.06,
    }),
    exteriorLeafDark: new THREE.MeshStandardMaterial({
      map: t.foliageDark.map,
      bumpMap: t.foliageDark.bump,
      bumpScale: 0.035,
      roughness: 0.84,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.foliageDark.map,
      emissiveIntensity: 0.05,
    }),
    exteriorLeafCard: new THREE.MeshStandardMaterial({
      map: t.leafCard,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.8,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.leafCard,
      emissiveIntensity: 0.05,
    }),
    exteriorPalmFrond: new THREE.MeshStandardMaterial({
      map: t.palmFrond,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.palmFrond,
      emissiveIntensity: 0.06,
    }),
    exteriorPalmFrondDry: new THREE.MeshStandardMaterial({
      map: t.palmFrondDry,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.86,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: t.palmFrondDry,
      emissiveIntensity: 0.05,
    }),
    exteriorRoofTile: new THREE.MeshStandardMaterial({
      color: 0xb0613a,
      roughness: 0.86,
      metalness: 0,
      emissive: 0x2e180d,
      emissiveIntensity: 0.25,
    }),
  };

  cachedMaterials = materials;
  cachedKey = key;
  return materials;
}
