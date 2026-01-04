import React from 'react';
import { 
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  ClipboardList,
  Tag,
} from 'lucide-react';
import { ShoppingItem, Ingredient, BusinessConfig, Unit, Recipe, WasteRecord } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';
import ProductionPlan from './ProductionPlan';
import WasteTracker from './WasteTracker';
import LabelCalculator from './LabelCalculator';

type OperationsTab = 'shopping' | 'production' | 'waste' | 'labels';

interface OperationsProps {
  shoppingList: ShoppingItem[];
  setShoppingList: React.Dispatch<React.SetStateAction<ShoppingItem[]>>;
  config: BusinessConfig;
  ingredients: Ingredient[];
  recipes: Recipe[];
  wasteRecords: WasteRecord[];
  setWasteRecords: React.Dispatch<React.SetStateAction<WasteRecord[]>>;
}

const Operations: React.FC<OperationsProps> = ({ 
  shoppingList, 
  setShoppingList, 
  config, 
  ingredients,
  recipes,
  wasteRecords,
  setWasteRecords,
}) => {
  const [activeTab, setActiveTab] = React.useState<OperationsTab>('shopping');
  const [newItem, setNewItem] = React.useState({ name: '', quantity: 1, price: 0, unit: 'un' as Unit });
  const [selectedIngredientId, setSelectedIngredientId] = React.useState<string>('');
  
  const symbol = CURRENCY_SYMBOLS[config.currency];
  const lowStockItems = ingredients.filter(i => i.stock <= i.minStock);

  const totalEstimated = shoppingList.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const checkedItems = shoppingList.filter(i => i.checked).length;

  const handleIngredientSelect = (ingredientId: string) => {
    setSelectedIngredientId(ingredientId);
    if (ingredientId) {
      const ingredient = ingredients.find(i => i.id === ingredientId);
      if (ingredient) {
        setNewItem({
          name: ingredient.name,
          quantity: 1,
          price: ingredient.packagePrice,
          unit: ingredient.unit,
        });
      }
    } else {
      setNewItem({ name: '', quantity: 1, price: 0, unit: 'un' });
    }
  };

  const addItem = () => {
    if (!newItem.name) return;
    setShoppingList([
      ...shoppingList,
      {
        id: 'shop-' + Date.now(),
        ...newItem,
        checked: false,
      }
    ]);
    setNewItem({ name: '', quantity: 1, price: 0, unit: 'un' });
    setSelectedIngredientId('');
  };

  const toggleItem = (id: string) => {
    setShoppingList(shoppingList.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const removeItem = (id: string) => {
    setShoppingList(shoppingList.filter(item => item.id !== id));
  };

  const addFromLowStock = () => {
    const newItems: ShoppingItem[] = lowStockItems
      .filter(ing => !shoppingList.some(s => s.name.toLowerCase() === ing.name.toLowerCase()))
      .map(ing => ({
        id: 'shop-' + Date.now() + '-' + ing.id,
        name: ing.name,
        quantity: ing.minStock * 2,
        price: ing.packagePrice,
        unit: ing.unit,
        checked: false,
      }));
    
    if (newItems.length > 0) {
      setShoppingList([...shoppingList, ...newItems]);
    }
  };

  const tabs = [
    { id: 'shopping' as const, label: 'Lista de Compras', icon: ShoppingCart },
    { id: 'production' as const, label: 'Mise en Place', icon: ClipboardList },
    { id: 'waste' as const, label: 'Desperdício', icon: Trash2 },
    { id: 'labels' as const, label: 'Etiquetas', icon: Tag },
  ];

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold">Operações</h2>
        <p className="text-muted-foreground mt-1">Ferramentas para gestão operacional diária.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            <tab.icon size={18} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Shopping List Tab */}
      {activeTab === 'shopping' && (
        <div className="space-y-6">
          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <button 
              onClick={addFromLowStock}
              className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold px-6 py-3 rounded-2xl flex items-center justify-center gap-2 transition-all border border-primary/20"
            >
              <AlertTriangle size={18} />
              Adicionar Itens em Falta ({lowStockItems.length})
            </button>
          )}

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass p-6 rounded-2xl">
              <p className="text-sm text-muted-foreground mb-1">Itens na Lista</p>
              <p className="text-2xl font-bold">{shoppingList.length}</p>
            </div>
            <div className="glass p-6 rounded-2xl">
              <p className="text-sm text-muted-foreground mb-1">Comprados</p>
              <p className="text-2xl font-bold text-primary">{checkedItems} / {shoppingList.length}</p>
            </div>
            <div className="glass p-6 rounded-2xl">
              <p className="text-sm text-muted-foreground mb-1">Total Estimado</p>
              <p className="text-2xl font-bold">{symbol} {totalEstimated.toFixed(2)}</p>
            </div>
          </div>

          {/* Add Item Form */}
          <div className="glass rounded-2xl p-4">
            <div className="flex flex-col gap-3">
              {/* Ingredient Selector */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">Selecionar do Estoque</label>
                  <select
                    className="w-full bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
                    value={selectedIngredientId}
                    onChange={(e) => handleIngredientSelect(e.target.value)}
                  >
                    <option value="">-- Selecione um insumo ou digite --</option>
                    {ingredients.map(ing => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} ({ing.unit}) - {symbol} {ing.packagePrice.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Manual Input or Selected Item Details */}
              <div className="flex flex-col sm:flex-row gap-3">
                <input 
                  type="text"
                  placeholder="Nome do item..."
                  className="flex-1 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
                  value={newItem.name}
                  onChange={(e) => {
                    setNewItem({ ...newItem, name: e.target.value });
                    setSelectedIngredientId('');
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && addItem()}
                />
                <input 
                  type="number"
                  placeholder="Qtd"
                  className="w-20 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
                />
                <div className="flex items-center gap-1 bg-secondary border border-border rounded-xl px-3">
                  <span className="text-muted-foreground text-sm">{newItem.unit}</span>
                </div>
                <input 
                  type="number"
                  step="0.01"
                  placeholder="Preço"
                  className="w-28 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
                  value={newItem.price || ''}
                  onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                />
                <button 
                  onClick={addItem}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  <Plus size={18} />
                  Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Shopping List */}
          {shoppingList.length === 0 ? (
            <div className="glass rounded-[2rem] p-12 text-center">
              <ShoppingCart size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-bold mb-2">Lista de compras vazia</h3>
              <p className="text-muted-foreground">Adicione itens manualmente ou importe os ingredientes em falta.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {shoppingList.map((item) => (
                <div 
                  key={item.id}
                  className={`glass rounded-2xl p-4 flex items-center gap-4 transition-all ${
                    item.checked ? 'opacity-60' : ''
                  }`}
                >
                  <button 
                    onClick={() => toggleItem(item.id)}
                    className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                      item.checked 
                        ? 'bg-primary border-primary text-primary-foreground' 
                        : 'border-border hover:border-primary'
                    }`}
                  >
                    {item.checked && <Check size={16} />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium ${item.checked ? 'line-through' : ''}`}>{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} {item.unit} • {symbol} {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Production Plan Tab */}
      {activeTab === 'production' && (
        <ProductionPlan 
          recipes={recipes} 
          ingredients={ingredients} 
          config={config} 
        />
      )}

      {/* Waste Tracker Tab */}
      {activeTab === 'waste' && (
        <WasteTracker 
          wasteRecords={wasteRecords}
          setWasteRecords={setWasteRecords}
          ingredients={ingredients}
          recipes={recipes}
          config={config}
        />
      )}

      {/* Label Calculator Tab */}
      {activeTab === 'labels' && (
        <LabelCalculator recipes={recipes} />
      )}
    </div>
  );
};

export default Operations;
