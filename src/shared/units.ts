import { UnitType } from './types';
import { formatMoney } from './format';

export const UNIT_LABELS: Record<UnitType, string> = {
  unidad: 'Unidad',
  docena: 'Docena (12)',
  'media docena': 'Media docena (6)',
  libra: 'Libra',
  kilo: 'Kilo',
  manojo: 'Manojo',
  saco: 'Saco',
};

export const UNIT_SHORT_LABELS: Record<UnitType, string> = {
  unidad: 'c/u',
  docena: 'docena',
  'media docena': '1/2 docena',
  libra: 'lb',
  kilo: 'kg',
  manojo: 'manojo',
  saco: 'saco',
};

const COUNT_UNITS: UnitType[] = ['unidad', 'media docena', 'docena'];

export function getAvailableSaleUnits(baseUnit: UnitType): UnitType[] {
  if (COUNT_UNITS.includes(baseUnit)) {
    return COUNT_UNITS;
  }
  return [baseUnit];
}

function getUnitFactor(baseUnit: UnitType, selectedUnit: UnitType): number {
  if (baseUnit === selectedUnit) return 1;

  if (baseUnit === 'unidad') {
    if (selectedUnit === 'docena') return 12;
    if (selectedUnit === 'media docena') return 6;
  }

  if (baseUnit === 'docena') {
    if (selectedUnit === 'media docena') return 0.5;
    if (selectedUnit === 'unidad') return 1 / 12;
  }

  if (baseUnit === 'media docena') {
    if (selectedUnit === 'docena') return 2;
    if (selectedUnit === 'unidad') return 1 / 6;
  }

  return 1;
}

export function formatQuantity(qty: number): string {
  if (qty === 0.5) return '1/2';
  if (Number.isInteger(qty)) return String(qty);
  return qty.toFixed(2).replace(/\.?0+$/, '');
}

export function calculateLinePrice(
  basePrice: number,
  baseUnit: UnitType,
  selectedUnit: UnitType,
  quantity: number
): {
  effectiveUnits: number;
  subtotal: number;
  formulaText: string;
} {
  const safeQty = Math.max(0, quantity);
  const factor = getUnitFactor(baseUnit, selectedUnit);
  const effectiveUnits = safeQty * factor;
  const subtotal = Math.round(effectiveUnits * basePrice * 100) / 100;

  const qtyText = formatQuantity(effectiveUnits);
  const formulaText = `${qtyText} × ${formatMoney(basePrice)} = ${formatMoney(subtotal)}`;

  return {
    effectiveUnits,
    subtotal,
    formulaText,
  };
}
