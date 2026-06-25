export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'un' | 'pct';

export interface Ingredient {
  id: string;
  name: string;
  unit: Unit;
  packageSize: number;
  packagePrice: number;
  costPerUnit: number;
  stock: number;
  minStock: number;
  updatedAt: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  subSubcategory?: string;
  ingredients: RecipeIngredient[];
  packagingCost: number;
  extraCost: number;
  desiredMargin: number;
  imageUrl?: string;
  marketingPitch?: string;
  suggestedPrice?: number;
  customPrice?: number;
  totalCost?: number;
  yield: number;
  yieldUnit: string;
  prepTime: number;
  validity: number;
  isPinned?: boolean;
  // Quick product (revenda — no technical sheet)
  isQuickProduct?: boolean;
  barcode?: string;
  stock?: number;
  minStock?: number;
  // Optional VAT/IVA rate (%) applied at invoice time. Price is treated as VAT-inclusive.
  vatRate?: number;
}

export interface Sale {
  id: string;
  recipeId: string;
  quantity: number;
  totalRevenue: number;
  totalCost: number;
  profit: number;
  timestamp: string;
  invoiceNumber?: string;
  clientNIF?: string;
  paymentMethod?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: Unit;
  checked: boolean;
}

export interface WasteRecord {
  id: string;
  ingredientId?: string;
  recipeId?: string;
  name: string;
  quantity: number;
  unit: Unit;
  reason: 'expired' | 'prep_error' | 'dropped' | 'other';
  cost: number;
  timestamp: string;
  notes?: string;
}

export interface ProductionPlanItem {
  recipeId: string;
  quantity: number;
}

export interface BusinessConfig {
  name: string;
  address: string;
  nif: string;
  logoUrl: string;
  whatsapp: string;
  monthlyGoal: number;
  currency: 'BRL' | 'AOA' | 'MZN';
}

export type TabType = 'dashboard' | 'recipes' | 'products' | 'inventory' | 'sales' | 'operations' | 'settings';
