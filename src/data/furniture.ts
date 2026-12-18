import type { FurnitureSpec, PlacementContext, ResolvedFurniture } from '../core/types';

const item = (id: string, ctx: PlacementContext): ResolvedFurniture => {
  const found = ctx.resolved[id];
  if (!found) {
    throw new Error(`Móvel referenciado "${id}" ainda não foi resolvido.`);
  }
  return found;
};

export const furnitureSpecs: FurnitureSpec[] = [
  {
    id: 'bathBox',
    label: 'Box do banheiro',
    room: 'banheiro',
    category: 'fixo',
    width: 175,
    depth: 71,
    heightCm: 195,
    color: '#7dd3fc',
    meta: {
      glassHeight: 195,
      showerHeight: 200,
    },
    place: () => ({ x: 0, y: 0 }),
  },
  {
    id: 'toilet',
    label: 'Vaso sanitário',
    room: 'banheiro',
    category: 'fixo',
    width: 48,
    depth: 36,
    heightCm: 42,
    color: '#f8fafc',
    meta: {
      tankWidth: 16,
      tankHeight: 42,
      bowlTopRadius: 17,
      bowlBottomRadius: 13,
      bowlHeight: 40,
      seatHeight: 3,
    },
    place: ({ structure }) => ({ x: 4, y: structure.bathBoxDepth + 18 }),
  },
  {
    id: 'bathSink',
    label: 'Pia do banheiro',
    room: 'banheiro',
    category: 'fixo',
    width: 38,
    depth: 82,
    heightCm: 87,
    color: '#e6ccb2',
    meta: {
      cabinetHeight: 68,
      counterHeight: 87,
      counterThickness: 4,
      basin: { x: 8, y: 20, width: 22, height: 10, depth: 42 },
      mirror: { offsetFromWall: 6, y: 102, width: 2, height: 75, depthInset: 8 },
    },
    place: ({ structure, self }) => ({
      x: structure.xBathEnd - self.width - 3,
      y: structure.bathBoxDepth + 12,
    }),
  },
  {
    id: 'shoeRack',
    label: 'Sapateira',
    room: 'corredor',
    category: 'movel',
    width: (85 * 2) / 3,
    depth: 22,
    heightCm: 47.5,
    color: '#b08968',
    meta: {
      topThickness: 3,
      referenceWidth: 85,
      bathroomShift: 10,
    },
    place: ({ structure, self }) => {
      const referenceWidth = Number(self.meta.referenceWidth ?? self.width);
      const bathroomShift = Number(self.meta.bathroomShift ?? 0);
      return {
        x:
          structure.xBathEnd +
          structure.muretWidth -
          referenceWidth -
          bathroomShift,
        y: structure.totalH - self.depth,
      };
    },
  },
  {
    id: 'fridge',
    label: 'Geladeira Consul 340L',
    room: 'cozinha',
    category: 'eletrodomestico',
    width: 71.4,
    depth: 62.1,
    heightCm: 169.5,
    color: '#cbd5e1',
    meta: {
      freezerDividerY: 118,
      handleTopY: 90,
      handleTopHeight: 22,
      handleBottomY: 126,
      handleBottomHeight: 16,
    },
    place: ({ structure, self }) => ({
      x: structure.xBathEnd + structure.fridgeBackMargin,
      y:
        structure.wallFridgeInternal -
        structure.fridgeSideMargin -
        self.depth,
    }),
  },
  {
    id: 'washer',
    label: 'Lava e Seca Samsung Eco Bubble 8.5kg',
    room: 'cozinha',
    category: 'eletrodomestico',
    width: 64,
    depth: 60,
    heightCm: 85,
    color: '#f8fafc',
    meta: {
      panelY: 66,
      panelHeight: 16,
      doorY: 38,
      doorRadius: 20,
      doorThickness: 4,
    },
    place: ({ structure, resolved, self }) => {
      const fridge = item('fridge', { structure, resolved, self });
      return {
        x: structure.xBathEnd + structure.washerBackMargin,
        y: fridge.y - structure.applianceGap - self.depth,
      };
    },
  },
  {
    id: 'cooktopCounter',
    label: 'Gaveteiro da cozinha',
    room: 'cozinha',
    category: 'movel',
    width: 60,
    depth: 42.9,
    heightCm: 88,
    color: '#f8fafc',
    meta: {},
    place: ({ structure }) => ({ x: structure.xBathEnd, y: 0 }),
  },
  {
    id: 'kitchenCountertop',
    label: 'Bancada de granito da cozinha',
    room: 'cozinha',
    category: 'fixo',
    width: 69,
    depth: 107.9,
    elevationCm: 88,
    heightCm: 4,
    color: '#94a3b8',
    meta: {},
    place: ({ structure }) => ({ x: structure.xBathEnd, y: 0 }),
  },
  {
    id: 'microwave',
    label: 'Micro-ondas',
    room: 'cozinha',
    category: 'eletrodomestico',
    width: 38,
    depth: 48,
    elevationCm: 92,
    heightCm: 28,
    color: '#d4d4d8',
    meta: {},
    place: ({ structure, resolved, self }) => {
      const top = item('kitchenCountertop', { structure, resolved, self });
      const washer = item('washer', { structure, resolved, self });
      return {
        x: top.x + (top.width - self.width) / 2,
        y: washer.y + (washer.depth - self.depth) / 2,
      };
    },
  },
  {
    id: 'airFryer',
    label: 'Air fryer',
    room: 'cozinha',
    category: 'eletrodomestico',
    width: 30,
    depth: 30,
    elevationCm: 92,
    heightCm: 36,
    color: '#334155',
    meta: {},
    place: ({ structure, resolved, self }) => {
      const counter = item('cooktopCounter', { structure, resolved, self });
      return {
        x: counter.x + (counter.width - self.width) / 2,
        y: counter.y + (counter.depth - self.depth) / 2,
      };
    },
  },
  {
    id: 'island',
    label: 'Ilha da cozinha',
    room: 'cozinha',
    category: 'fixo',
    width: 85,
    depth: 200,
    heightCm: 92,
    color: '#f1f5f9',
    meta: {
      baseInset: 18,
      baseHeight: 88,
      topThickness: 4,
      cooktop: {
        widthX: 50,
        depthY: 30,
        marginFromEnd: 10,
        thickness: 1.5,
        burnerHeight: 0.8,
        burners: [
          { dx: 14, radius: 7 },
          { dx: 36, radius: 8.5 },
        ],
      },
      sink: {
        offsetX: 28,
        offsetY: 28,
        radius: 19,
        innerRadius: 15,
        bowlDepth: 18,
        rimHeight: 1.5,
        innerHeight: 1,
        faucet: { offsetY: 8, radiusTop: 2, radiusBottom: 2.5, height: 24 },
        spout: { offsetX: 26.5, offsetY: 8, widthX: 3, height: 2.5, depthY: 16 },
      },
    },
    place: ({ structure }) => ({ x: structure.xIslandStart, y: 0 }),
  },
  {
    id: 'stool1',
    label: 'Banqueta 1',
    room: 'cozinha',
    category: 'movel',
    width: 32,
    depth: 32,
    heightCm: 66,
    color: '#b08968',
    allowOverlapWith: ['island'],
    meta: {
      seatY: 63,
      seatThickness: 4,
      legOffset: 8,
      legRadius: 1.5,
      legHeight: 63,
      ringY: 22,
      ringRadius: 10,
      ringTube: 1,
      centerOffsetFromIslandEnd: 11,
      centerY: 62,
    },
    place: ({ structure, self }) => ({
      x:
        structure.xIslandEnd +
        Number(self.meta.centerOffsetFromIslandEnd ?? 11) -
        self.width / 2,
      y: Number(self.meta.centerY ?? 62) - self.depth / 2,
    }),
  },
  {
    id: 'stool2',
    label: 'Banqueta 2',
    room: 'cozinha',
    category: 'movel',
    width: 32,
    depth: 32,
    heightCm: 66,
    color: '#b08968',
    allowOverlapWith: ['island'],
    meta: {
      seatY: 63,
      seatThickness: 4,
      legOffset: 8,
      legRadius: 1.5,
      legHeight: 63,
      ringY: 22,
      ringRadius: 10,
      ringTube: 1,
      centerOffsetFromIslandEnd: 11,
      centerY: 138,
    },
    place: ({ structure, self }) => ({
      x:
        structure.xIslandEnd +
        Number(self.meta.centerOffsetFromIslandEnd ?? 11) -
        self.width / 2,
      y: Number(self.meta.centerY ?? 138) - self.depth / 2,
    }),
  },
  {
    id: 'sofa',
    label: 'Sofá-cama',
    room: 'sala',
    category: 'movel',
    width: 85,
    depth: 180,
    heightCm: 82,
    color: '#cbb89f',
    meta: {
      cushionColor: '#d8c7b0',
      legHeight: 8,
      baseHeight: 34,
      baseY: 8,
      backWidth: 18,
      backY: 42,
      backHeight: 40,
      armY: 42,
      armHeight: 20,
      armDepth: 14,
      cushionY: 42,
      cushionHeight: 6,
      cushionInset: 32,
    },
    place: ({ structure, self }) => ({
      x: structure.xDivWall - self.width,
      y: structure.doorRoom + (structure.wallDivRoom - self.depth) / 2,
    }),
  },
  {
    id: 'rollingTable',
    label: 'Mesa ponte amarela',
    room: 'sala',
    category: 'movel',
    width: 55,
    depth: 190,
    heightCm: 74,
    color: '#b08968',
    allowOverlapWith: ['sofa'],
    meta: {
      gapFromSofa: -20,
      topY: 71,
      topThickness: 3.5,
      stringerY: 67,
      stringerHeight: 4,
      legOffsetX: 4,
      legOffsetY: 2,
      legHeight: 65,
      legSize: 3.5,
      crossbarHeight: 3,
      wheelRadius: 3,
      wheelHeight: 6,
    },
    place: ({ structure, resolved, self }) => {
      const sofa = item('sofa', { structure, resolved, self });
      const gap = Number(self.meta.gapFromSofa ?? 20);
      return {
        x: sofa.x - gap - self.width,
        y: sofa.y + (sofa.depth - self.depth) / 2,
      };
    },
  },
  {
    id: 'bed',
    label: 'Cama',
    room: 'quarto',
    category: 'movel',
    width: 128,
    depth: 188,
    heightCm: 52,
    color: '#e6ccb2',
    meta: {
      baseHeight: 30,
      mattressY: 30,
      mattressHeight: 22,
      blanketY: 34,
      blanketHeight: 19,
      blanketInset: 55,
      pillowY: 52,
      pillowHeight: 12,
      pillowDepth: 30,
      pillowInset: 8,
      pillowGap: 8,
    },
    place: ({ structure, self }) => ({
      x: structure.xDivWall,
      y: structure.totalH - self.depth,
    }),
  },
  {
    id: 'nightstand',
    label: 'Apoio de cabeceira',
    room: 'quarto',
    category: 'movel',
    width: 22,
    depth: 45,
    heightCm: 55,
    color: '#b08968',
    meta: {},
    place: ({ structure, resolved, self }) => {
      const bed = item('bed', { structure, resolved, self });
      return {
        x: bed.x + bed.width,
        y: structure.totalH - self.depth,
      };
    },
  },
  {
    id: 'wardrobe',
    label: 'Armário',
    room: 'quarto',
    category: 'movel',
    width: 115,
    depth: 60,
    heightCm: 220,
    color: '#e6ccb2',
    meta: {
      doorSeamWidth: 1,
      seamY: 5,
      seamHeight: 210,
      handleWidth: 2,
      handleHeight: 30,
      handleOffset: 7,
      handleY: 95,
    },
    place: ({ structure, resolved, self }) => {
      const nightstand = item('nightstand', { structure, resolved, self });
      return {
        x: nightstand.x + nightstand.width,
        y: structure.totalH - self.depth,
      };
    },
  },
  {
    id: 'laundryBasket',
    label: 'Cesto de roupa',
    room: 'quarto',
    category: 'movel',
    width: 35,
    depth: 45,
    heightCm: 58,
    color: '#fda4af',
    meta: {
      offsetY: 120,
    },
    place: ({ structure, self }) => ({
      x: structure.xEnd - self.width,
      y: 120,
    }),
  },
  {
    id: 'desk',
    label: 'Bancada de trabalho',
    room: 'quarto',
    category: 'movel',
    width: 120,
    depth: 45,
    heightCm: 74,
    color: '#e0f2fe',
    meta: {
      cornerRadius: 3,
      topY: 71,
      topThickness: 3.5,
      legRadius: 2,
      legHeight: 71,
      legInset: 6,
    },
    place: ({ structure, self }) => ({
      x: structure.xEnd - self.width,
      y: 0,
    }),
  },
  {
    id: 'deskChair',
    label: 'Cadeira do escritório',
    room: 'quarto',
    category: 'movel',
    width: 50,
    depth: 50,
    heightCm: 92,
    color: '#334155',
    meta: {
      marginFromDesk: 10,
      pistonY: 4,
      pistonRadius: 2.5,
      pistonHeight: 40,
      starRadius: 11,
      starLegLength: 24,
      starLegY: 5,
      seatY: 44,
      seatWidth: 46,
      seatHeight: 6,
      seatDepth: 42,
      backY: 50,
      backWidth: 42,
      backHeight: 42,
      backDepth: 6,
      backOffsetZ: 16,
    },
    place: ({ structure, resolved, self }) => {
      const desk = item('desk', { structure, resolved, self });
      const margin = (self.meta as { marginFromDesk?: number }).marginFromDesk ?? 10;
      return {
        x: desk.x + (desk.width - self.width) / 2,
        y: desk.y + desk.depth + margin,
      };
    },
  },
  {
    id: 'tv',
    label: 'TV de parede',
    room: 'quarto',
    category: 'decoracao',
    width: 100,
    depth: 4,
    elevationCm: 115,
    heightCm: 58,
    color: '#1e293b',
    meta: {
      screenInset: 2,
      screenY: 117,
      screenHeight: 54,
      screenThickness: 0.8,
    },
    place: ({ structure, self }) => ({
      x: structure.xDivWall + structure.bedroomW / 2 - self.width / 2,
      y: 2,
    }),
  },
];
