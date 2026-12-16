import type { ResolvedLayout, ValidationIssue } from './types';

const EPS = 0.05;

export function validateLayout(layout: ResolvedLayout): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const s = layout.structure;
  const items = layout.furniture;

  for (const item of items) {
    if (
      item.x < -EPS ||
      item.y < -EPS ||
      item.x + item.width > s.totalW + EPS ||
      item.y + item.depth > s.totalH + EPS
    ) {
      issues.push({
        severity: 'error',
        code: 'OUT_OF_BOUNDS',
        message: `"${item.label}" ultrapassa os limites internos do imóvel (${s.totalW} × ${s.totalH} cm).`,
        items: [item.id],
      });
    }
  }

  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      const allowed =
        a.allowOverlapWith?.includes(b.id) || b.allowOverlapWith?.includes(a.id);
      if (allowed) continue;

      const overlapX =
        Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY =
        Math.min(a.y + a.depth, b.y + b.depth) - Math.max(a.y, b.y);
      if (overlapX <= EPS || overlapY <= EPS) continue;

      const aTop = a.elevationCm + a.heightCm;
      const bTop = b.elevationCm + b.heightCm;
      const overlapElevation =
        Math.min(aTop, bTop) - Math.max(a.elevationCm, b.elevationCm);
      if (overlapElevation <= EPS) continue;

      issues.push({
        severity: 'error',
        code: 'COLLISION',
        message: `Colisão entre "${a.label}" e "${b.label}" (${overlapX.toFixed(1)} × ${overlapY.toFixed(1)} cm).`,
        items: [a.id, b.id],
      });
    }
  }

  const fridge = layout.byId.fridge;
  const washer = layout.byId.washer;
  const cooktopCounter = layout.byId.cooktopCounter;

  if (fridge && washer && cooktopCounter) {
    const kitchenWallUsed =
      fridge.depth + s.applianceGap + washer.depth + cooktopCounter.depth;
    if (kitchenWallUsed > s.wallFridgeInternal + EPS) {
      issues.push({
        severity: 'error',
        code: 'KITCHEN_WALL_OVERFLOW',
        message: `Eletrodomésticos e balcão somam ${kitchenWallUsed.toFixed(1)} cm e excedem a parede de ${s.wallFridgeInternal} cm da cozinha.`,
        items: [fridge.id, washer.id, cooktopCounter.id],
      });
    }
    const realGap = fridge.y - (washer.y + washer.depth);
    if (Math.abs(realGap - s.applianceGap) > EPS) {
      issues.push({
        severity: 'error',
        code: 'KITCHEN_APPLIANCE_GAP',
        message: `A folga entre geladeira e lava e seca é ${realGap.toFixed(1)} cm, mas deveria ser ${s.applianceGap} cm.`,
        items: [fridge.id, washer.id],
      });
    }
  }

  const bed = layout.byId.bed;
  const nightstand = layout.byId.nightstand;
  const wardrobe = layout.byId.wardrobe;
  if (bed && nightstand && wardrobe) {
    const wallUsed = bed.width + nightstand.width + wardrobe.width;
    if (wallUsed > s.bedroomW + EPS) {
      issues.push({
        severity: 'error',
        code: 'BEDROOM_WALL_OVERFLOW',
        message: `Cama, apoio e armário somam ${wallUsed.toFixed(1)} cm e excedem a parede de ${s.bedroomW} cm do quarto.`,
        items: [bed.id, nightstand.id, wardrobe.id],
      });
    }
  }

  if (Math.abs(s.totalH - s.bathTotalH - 100) > EPS) {
    issues.push({
      severity: 'error',
      code: 'CORRIDOR_LENGTH',
      message: `O corredor de entrada deve ter exatamente 100 cm (atual: ${(s.totalH - s.bathTotalH).toFixed(1)} cm).`,
      items: ['entryCorridor'],
    });
  }

  return issues;
}
