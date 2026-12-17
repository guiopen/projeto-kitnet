import type { DerivedStructure } from '../../core/types';

export const cm = (value: number): number => value / 100;

export const APARTMENT_ELEVATION = 3;

export const toWorldX = (structure: DerivedStructure, xCm: number): number =>
  (xCm - structure.totalW / 2) / 100;

export const toWorldZ = (structure: DerivedStructure, yCm: number): number =>
  (yCm - structure.totalH / 2) / 100;

export const toWorldY = (yCm: number): number => yCm / 100;
