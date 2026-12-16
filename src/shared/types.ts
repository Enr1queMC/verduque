export type ProductCategory = 'Frutas' | 'Verduras' | 'Otros';

export type UnitType =
  | 'unidad'
  | 'docena'
  | 'media docena'
  | 'libra'
  | 'kilo'
  | 'manojo'
  | 'saco';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  /** Emoji (ej. "🍎") o URL / DataURL de imagen */
  image: string;
  unit: UnitType;
  price: number;
  available: boolean;
  updatedAt: number;
}

export interface BusinessInfo {
  name: string;
  schedule: string;
  address: string;
  /** Número de WhatsApp con código de país (ej. "50760000000") */
  whatsapp: string;
  updatedAt: number;
}

export interface CartItem {
  lineId: string;
  productId: string;
  productName: string;
  productImage: string;
  baseUnit: UnitType;
  basePrice: number;
  selectedUnit: UnitType;
  quantity: number;
  effectiveUnits: number;
  subtotal: number;
  formulaText: string;
}

export interface VersionInfo {
  versionCode: number;
  versionName: string;
  urlApk: string;
  notas: string;
  obligatoria: boolean;
}

export interface BackupData {
  version: number;
  exportedAt: number;
  business: BusinessInfo;
  products: Omit<Product, 'id'>[];
}

export const CATEGORIES: ProductCategory[] = ['Frutas', 'Verduras', 'Otros'];

export const ALL_UNITS: UnitType[] = [
  'unidad',
  'docena',
  'media docena',
  'libra',
  'kilo',
  'manojo',
  'saco',
];

export const DEFAULT_BUSINESS_INFO: BusinessInfo = {
  name: 'Verdulería y Frutería Verduque',
  schedule: 'Lunes a Sábado: 7:00 a.m. - 6:00 p.m.',
  address: 'Panamá (Yappy / WhatsApp: 6598-7232)',
  whatsapp: '50765987232',
  updatedAt: Date.now(),
};
