export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'un' | 'pct';

export interface PurchaseRecord {
  id: string;
  date: string;
  supplier?: string;
  quantity: number;
  totalPaid: number;
  previousCostPerUnit: number;
  newCostPerUnit: number;
  purchaseCostPerUnit: number;
}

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
  supplier?: string;
  purchases?: PurchaseRecord[];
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
  /** Tipo de documento fiscal: FT (Fatura) ou NC (Nota de Crédito) */
  docType?: 'FT' | 'NC';
  /** Se este registo é uma NC, referência à fatura original anulada */
  originalInvoice?: string;
  /** Motivo da anulação (obrigatório na NC segundo AGT) */
  cancelReason?: string;
  /** Marca fatura original como anulada (quando existe NC associada) */
  canceledByNC?: string;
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
  onboardingCompleted?: boolean;
}

export type TabType = 'dashboard' | 'recipes' | 'products' | 'inventory' | 'sales' | 'operations' | 'settings';
