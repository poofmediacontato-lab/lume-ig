import { Ingredient, Recipe, BusinessConfig, Sale } from '../types';

export const INITIAL_CONFIG: BusinessConfig = {
  name: "Minha Gastronomia",
  address: "",
  nif: "",
  logoUrl: "",
  whatsapp: "244957523104",
  monthlyGoal: 500000,
  currency: 'AOA',
  onboardingCompleted: false,
};

export const DIAGNOSTIC_WHATSAPP = '244957523104';

export const MOCK_INGREDIENTS: Ingredient[] = [
  {
    id: 'ing-1',
    name: 'Farinha de Trigo',
    unit: 'kg',
    packageSize: 1,
    packagePrice: 6.50,
    costPerUnit: 0.0065,
    stock: 10,
    minStock: 2,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ing-2',
    name: 'Açúcar Refinado',
    unit: 'kg',
    packageSize: 1,
    packagePrice: 4.80,
    costPerUnit: 0.0048,
    stock: 5,
    minStock: 1,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ing-3',
    name: 'Ovos',
    unit: 'un',
    packageSize: 30,
    packagePrice: 18.00,
    costPerUnit: 0.60,
    stock: 60,
    minStock: 12,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ing-4',
    name: 'Leite Integral',
    unit: 'l',
    packageSize: 1,
    packagePrice: 5.50,
    costPerUnit: 0.0055,
    stock: 8,
    minStock: 3,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ing-5',
    name: 'Manteiga',
    unit: 'kg',
    packageSize: 0.5,
    packagePrice: 15.00,
    costPerUnit: 0.030,
    stock: 2,
    minStock: 1,
    updatedAt: new Date().toISOString()
  },
  {
    id: 'ing-6',
    name: 'Chocolate em Pó',
    unit: 'kg',
    packageSize: 0.4,
    packagePrice: 12.00,
    costPerUnit: 0.030,
    stock: 1.5,
    minStock: 0.5,
    updatedAt: new Date().toISOString()
  },
];

export const MOCK_RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    name: 'Bolo de Cenoura Premium',
    description: 'Bolo fofinho com cobertura de chocolate belga.',
    category: 'Bolos',
    ingredients: [
      { ingredientId: 'ing-1', quantity: 300 },
      { ingredientId: 'ing-2', quantity: 200 },
      { ingredientId: 'ing-3', quantity: 3 },
      { ingredientId: 'ing-4', quantity: 200 },
    ],
    packagingCost: 2.50,
    extraCost: 1.00,
    desiredMargin: 0.65,
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
    yield: 1,
    yieldUnit: 'Unidade',
    prepTime: 60,
    validity: 3,
    totalCost: 9.31,
    suggestedPrice: 26.60,
  },
  {
    id: 'rec-2',
    name: 'Brigadeiro Gourmet',
    description: 'Brigadeiro cremoso com chocolate 70% cacau.',
    category: 'Doces',
    ingredients: [
      { ingredientId: 'ing-6', quantity: 100 },
      { ingredientId: 'ing-4', quantity: 395 },
      { ingredientId: 'ing-5', quantity: 30 },
    ],
    packagingCost: 0.50,
    extraCost: 0.30,
    desiredMargin: 0.70,
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400',
    yield: 30,
    yieldUnit: 'Unidades',
    prepTime: 30,
    validity: 7,
    totalCost: 0.23,
    suggestedPrice: 0.76,
  },
];

export const MOCK_SALES: Sale[] = [
  {
    id: 'sale-1',
    recipeId: 'rec-1',
    quantity: 5,
    totalRevenue: 133.00,
    totalCost: 46.55,
    profit: 86.45,
    timestamp: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'sale-2',
    recipeId: 'rec-2',
    quantity: 50,
    totalRevenue: 38.00,
    totalCost: 11.50,
    profit: 26.50,
    timestamp: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'sale-3',
    recipeId: 'rec-1',
    quantity: 3,
    totalRevenue: 79.80,
    totalCost: 27.93,
    profit: 51.87,
    timestamp: new Date().toISOString(),
  },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  BRL: 'R$',
  AOA: 'Kz',
  MZN: 'MT'
};

export const CATEGORIES = [
  'Bolos',
  'Doces',
  'Salgados',
  'Bebidas',
  'Sobremesas',
  'Pães',
  'Refeições',
  'Geral'
];
