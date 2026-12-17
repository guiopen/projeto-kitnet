import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { furnitureSpecs } from '../src/data/furniture';
import { structure } from '../src/data/structure';
import { resolveLayout } from '../src/core/layoutEngine';

vi.mock('@react-three/drei', async () => {
  const react = await import('react');
  return {
    RoundedBox: (props: {
      args: [number, number, number];
      position: [number, number, number];
      children?: { props?: { object?: unknown } };
    }) =>
      react.createElement(
        'mesh',
        {
          position: props.position,
          material: props.children?.props?.object,
        },
        react.createElement('boxGeometry', { args: props.args }),
      ),
    MeshReflectorMaterial: () => null,
  };
});

vi.mock('../src/views/view3d/materials', () => ({
  getSceneMaterials: () =>
    new Proxy(
      {},
      {
        get: (_target, prop) => String(prop),
      },
    ),
}));

import { Decor3D } from '../src/views/view3d/Decor3D';
import { Exterior3D } from '../src/views/view3d/Exterior3D';
import { Furniture3D } from '../src/views/view3d/Furniture3D';
import { Walls3D } from '../src/views/view3d/Walls3D';

const layout = resolveLayout(structure, furnitureSpecs);

type Vec3 = [number, number, number];

interface Box {
  min: Vec3;
  max: Vec3;
  material: string;
}

interface Face {
  axis: 0 | 1 | 2;
  sign: 1 | -1;
  plane: number;
  min: [number, number];
  max: [number, number];
  box: Box;
}

interface MarkupNode {
  tag: string;
  attrs: Record<string, string>;
  children: MarkupNode[];
}

function parseAttrs(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([\w:-]+)="([^"]*)"/g;
  let match = regex.exec(source);
  while (match) {
    attrs[match[1]] = match[2];
    match = regex.exec(source);
  }
  return attrs;
}

function parseMarkup(markup: string): MarkupNode {
  const root: MarkupNode = { tag: 'root', attrs: {}, children: [] };
  const stack: MarkupNode[] = [root];
  const tokenRegex = /<\/?([A-Za-z][\w-]*)((?:"[^"]*"|[^>])*)>/g;
  let match = tokenRegex.exec(markup);
  while (match) {
    const token = match[0];
    if (token.startsWith('</')) {
      stack.pop();
    } else {
      const node: MarkupNode = {
        tag: match[1].toLowerCase(),
        attrs: parseAttrs(match[2]),
        children: [],
      };
      stack[stack.length - 1].children.push(node);
      if (!token.endsWith('/>')) {
        stack.push(node);
      }
    }
    match = tokenRegex.exec(markup);
  }
  return root;
}

function parseVec(value: string | undefined, fallback: Vec3): Vec3 {
  if (!value) return fallback;
  const parts = value.split(',').map((part) => Number(part));
  if (parts.length === 1 && !Number.isNaN(parts[0])) {
    return [parts[0], parts[0], parts[0]];
  }
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    return fallback;
  }
  return [parts[0], parts[1], parts[2]];
}

function isZeroVec(v: Vec3): boolean {
  return v.every((value) => Math.abs(value) < 1e-9);
}

function isUnitVec(v: Vec3): boolean {
  return v.every((value) => Math.abs(value - 1) < 1e-9);
}

function collectBoxes(node: MarkupNode): Box[] {
  const boxes: Box[] = [];

  const visit = (
    current: MarkupNode,
    offset: Vec3,
    skip: boolean,
  ): void => {
    if (current.tag === 'mesh') {
      if (skip) return;
      const rotation = parseVec(current.attrs.rotation, [0, 0, 0]);
      const scale = parseVec(current.attrs.scale, [1, 1, 1]);
      if (!isZeroVec(rotation) || !isUnitVec(scale)) return;
      const geometry = current.children.find(
        (child) => child.tag === 'boxgeometry',
      );
      if (!geometry?.attrs.args) return;
      const size = parseVec(geometry.attrs.args, [0, 0, 0]);
      const position = parseVec(current.attrs.position, [0, 0, 0]);
      const center: Vec3 = [
        offset[0] + position[0],
        offset[1] + position[1],
        offset[2] + position[2],
      ];
      const primitive = current.children.find(
        (child) => child.tag === 'primitive',
      );
      const inlineMaterial = current.children.find(
        (child) => child.tag === 'meshstandardmaterial',
      );
      const material =
        primitive?.attrs.object ??
        current.attrs.material ??
        (inlineMaterial
          ? `inline:${inlineMaterial.attrs.color}:${inlineMaterial.attrs.roughness}:${inlineMaterial.attrs.metalness}`
          : '');
      boxes.push({
        min: [
          center[0] - size[0] / 2,
          center[1] - size[1] / 2,
          center[2] - size[2] / 2,
        ],
        max: [
          center[0] + size[0] / 2,
          center[1] + size[1] / 2,
          center[2] + size[2] / 2,
        ],
        material,
      });
      return;
    }

    const position = parseVec(current.attrs.position, [0, 0, 0]);
    const rotation = parseVec(current.attrs.rotation, [0, 0, 0]);
    const scale = parseVec(current.attrs.scale, [1, 1, 1]);
    const transformUnsafe =
      !isZeroVec(rotation) || !isUnitVec(scale);
    const nextSkip = skip || (current.tag === 'group' && transformUnsafe);
    const nextOffset: Vec3 = [
      offset[0] + position[0],
      offset[1] + position[1],
      offset[2] + position[2],
    ];
    for (const child of current.children) {
      visit(child, nextOffset, nextSkip);
    }
  };

  for (const child of node.children) {
    visit(child, [0, 0, 0], false);
  }
  return boxes;
}

function facesFromBoxes(boxes: Box[]): Face[] {
  const faces: Face[] = [];
  const axes: Array<[0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2]> = [
    [0, 1, 2],
    [1, 0, 2],
    [2, 0, 1],
  ];
  for (const box of boxes) {
    for (const [axis, first, second] of axes) {
      for (const sign of [-1, 1] as const) {
        faces.push({
          axis,
          sign,
          plane: sign > 0 ? box.max[axis] : box.min[axis],
          min: [box.min[first], box.min[second]],
          max: [box.max[first], box.max[second]],
          box,
        });
      }
    }
  }
  return faces;
}

interface Violation {
  plane: number;
  axis: number;
  sign: number;
  materialA: string;
  materialB: string;
  minA: Vec3;
  maxA: Vec3;
  minB: Vec3;
  maxB: Vec3;
  overlap: [number, number];
}

function pointInsideBox(point: Vec3, box: Box): boolean {
  const epsilon = 1e-7;
  return (
    point[0] > box.min[0] + epsilon &&
    point[0] < box.max[0] - epsilon &&
    point[1] > box.min[1] + epsilon &&
    point[1] < box.max[1] - epsilon &&
    point[2] > box.min[2] + epsilon &&
    point[2] < box.max[2] - epsilon
  );
}

function isOccluded(
  point: Vec3,
  boxes: Box[],
  occluders: Box[],
): boolean {
  return [...boxes, ...occluders].some((box) => pointInsideBox(point, box));
}

function findCoplanarOverlaps(boxes: Box[]): Violation[] {
  const faces = facesFromBoxes(boxes);
  const violations: Violation[] = [];
  const planeEpsilon = 1e-5;
  const overlapEpsilon = 1e-4;
  const floorOccluder: Box = {
    min: [-100, -1, -100],
    max: [100, 0, 100],
    material: 'floor-occluder',
  };
  const occluders = [floorOccluder];

  for (let i = 0; i < faces.length; i += 1) {
    const a = faces[i];
    for (let j = i + 1; j < faces.length; j += 1) {
      const b = faces[j];
      if (a.axis !== b.axis || a.sign !== b.sign) continue;
      if (Math.abs(a.plane - b.plane) > planeEpsilon) continue;
      if (a.box === b.box) continue;
      if (a.box.material === b.box.material && a.box.material !== '') continue;
      const overlap0 =
        Math.min(a.max[0], b.max[0]) - Math.max(a.min[0], b.min[0]);
      const overlap1 =
        Math.min(a.max[1], b.max[1]) - Math.max(a.min[1], b.min[1]);
      if (overlap0 <= overlapEpsilon || overlap1 <= overlapEpsilon) continue;

      const otherAxes = [0, 1, 2].filter((axis) => axis !== a.axis);
      const rectMin0 = Math.max(a.min[0], b.min[0]);
      const rectMax0 = Math.min(a.max[0], b.max[0]);
      const rectMin1 = Math.max(a.min[1], b.min[1]);
      const rectMax1 = Math.min(a.max[1], b.max[1]);
      const samples: Array<[number, number]> = [
        [(rectMin0 + rectMax0) / 2, (rectMin1 + rectMax1) / 2],
        [rectMin0 + (rectMax0 - rectMin0) * 0.25, rectMin1 + (rectMax1 - rectMin1) * 0.25],
        [rectMin0 + (rectMax0 - rectMin0) * 0.75, rectMin1 + (rectMax1 - rectMin1) * 0.25],
        [rectMin0 + (rectMax0 - rectMin0) * 0.25, rectMin1 + (rectMax1 - rectMin1) * 0.75],
        [rectMin0 + (rectMax0 - rectMin0) * 0.75, rectMin1 + (rectMax1 - rectMin1) * 0.75],
      ];
      const anyVisible = samples.some(([p0, p1]) => {
        const point: Vec3 = [0, 0, 0];
        point[a.axis] = a.plane + a.sign * 1e-4;
        point[otherAxes[0]] = p0;
        point[otherAxes[1]] = p1;
        return !isOccluded(point, boxes, occluders);
      });
      if (!anyVisible) continue;

      violations.push({
        plane: a.plane,
        axis: a.axis,
        sign: a.sign,
        materialA: a.box.material,
        materialB: b.box.material,
        minA: a.box.min,
        maxA: a.box.max,
        minB: b.box.min,
        maxB: b.box.max,
        overlap: [overlap0, overlap1],
      });
    }
  }

  return violations;
}

describe('3D — faces coplanares sobrepostas', () => {
  it('detecta faces visíveis no mesmo plano com a mesma normal', () => {
    const box = (
      center: Vec3,
      size: Vec3,
      material: string,
    ): Box => ({
      min: [
        center[0] - size[0] / 2,
        center[1] - size[1] / 2,
        center[2] - size[2] / 2,
      ],
      max: [
        center[0] + size[0] / 2,
        center[1] + size[1] / 2,
        center[2] + size[2] / 2,
      ],
      material,
    });

    const coplanar = findCoplanarOverlaps([
      box([0, 0.5, 0], [1, 1, 1], 'A'),
      box([0.25, 0.5, 0], [1, 1, 1], 'B'),
    ]);
    expect(coplanar.length).toBeGreaterThan(0);

    const touching = findCoplanarOverlaps([
      box([0, 0.5, 0], [1, 1, 1], 'A'),
      box([1, 0.5, 0], [1, 1, 1], 'B'),
    ]);
    expect(touching).toEqual([]);

    const sameMaterial = findCoplanarOverlaps([
      box([0, 0.5, 0], [1, 1, 1], 'A'),
      box([0.25, 0.5, 0], [1, 1, 1], 'A'),
    ]);
    expect(sameMaterial).toEqual([]);
  });

  it('não permite faces visíveis no mesmo plano com a mesma normal', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const markup = renderToStaticMarkup(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Exterior3D, { structure: layout.structure }),
        React.createElement(Walls3D, {
          structure: layout.structure,
          wallHeightCm: layout.structure.ceilingH,
        }),
        React.createElement(Decor3D, { layout }),
        React.createElement(Furniture3D, { layout }),
      ),
    );
    errorSpy.mockRestore();
    const boxes = collectBoxes(parseMarkup(markup));
    expect(boxes.length).toBeGreaterThan(100);
    const violations = findCoplanarOverlaps(boxes);
    if (violations.length > 0) {
      const details = violations
        .slice(0, 10)
        .map((violation) =>
          [
            `eixo=${violation.axis} sinal=${violation.sign} plano=${violation.plane.toFixed(4)}`,
            `materiais=${violation.materialA || '?'} x ${violation.materialB || '?'}`,
            `A=${JSON.stringify(violation.minA)}..${JSON.stringify(violation.maxA)}`,
            `B=${JSON.stringify(violation.minB)}..${JSON.stringify(violation.maxB)}`,
          ].join(' '),
        )
        .join('\n');
      throw new Error(
        `Faces coplanares visíveis (${violations.length}):\n${details}`,
      );
    }
    expect(violations).toEqual([]);
  });
});
