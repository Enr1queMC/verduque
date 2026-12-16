import { Product } from './types';

export const EMOJI_PRESETS = [
  '🍎', '🍌', '🍊', '🍋', '🍉', '🍇', '🍓', '🍍', '🥭', '🥑',
  '🍅', '🥔', '🥕', '🧅', '🧄', '🌽', '🌶️', '🥒', '🥬', '🥦',
  '🫑', '🍆', '🍠', '🥥', '🍈', '🍐', '🍑', '🍒', '🥝', '🥚',
  '🧀', '🍯', '🫘', '🥜', '🌿', '🛒',
];

export const SAMPLE_PRODUCTS: Omit<Product, 'id' | 'updatedAt'>[] = [
  { name: 'Naranja (6x$1)', category: 'Frutas', image: '🍊', unit: 'unidad', price: 0.17, available: true },
  { name: 'Mandarina (4x$1)', category: 'Frutas', image: '🍊', unit: 'unidad', price: 0.25, available: true },
  { name: 'Guineo', category: 'Frutas', image: '🍌', unit: 'libra', price: 0.60, available: true },
  { name: 'Manzana', category: 'Frutas', image: '🍎', unit: 'unidad', price: 0.50, available: true },
  { name: 'Sandía', category: 'Frutas', image: '🍉', unit: 'unidad', price: 3.50, available: true },
  { name: 'Piña (3x$1)', category: 'Frutas', image: '🍍', unit: 'unidad', price: 0.33, available: true },
  { name: 'Otoe', category: 'Verduras', image: '🥔', unit: 'libra', price: 1.80, available: true },
  { name: 'Ñampí', category: 'Verduras', image: '🥔', unit: 'libra', price: 1.80, available: true },
  { name: 'Tomate', category: 'Verduras', image: '🍅', unit: 'libra', price: 1.90, available: true },
  { name: 'Camote', category: 'Verduras', image: '🍠', unit: 'libra', price: 1.80, available: true },
  { name: 'Pimentón', category: 'Verduras', image: '🫑', unit: 'libra', price: 2.10, available: true },
  { name: 'Cebolla', category: 'Verduras', image: '🧅', unit: 'libra', price: 2.10, available: true },
  { name: 'Apio', category: 'Verduras', image: '🥬', unit: 'libra', price: 1.30, available: true },
  { name: 'Perejil', category: 'Verduras', image: '🌿', unit: 'libra', price: 3.10, available: true },
  { name: 'Lechuga', category: 'Verduras', image: '🥬', unit: 'libra', price: 1.80, available: true },
  { name: 'Repollo', category: 'Verduras', image: '🥬', unit: 'libra', price: 2.30, available: true },
  { name: 'Remolacha', category: 'Verduras', image: '🟣', unit: 'libra', price: 1.80, available: true },
];
