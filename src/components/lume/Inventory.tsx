import React from 'react';
import { 
  Search, 
  Plus, 
  Package,
  AlertTriangle,
  Trash2,
  Edit2,
  X,
  ShoppingCart,
} from 'lucide-react';
import { Ingredient, Unit } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface InventoryProps {
  ingredients: Ingredient[];
  currency: string;
  onSave: (ingredient: Ingredient) => void;
  onDelete: (id: string) => void;
}

const UNITS: { value: Unit; label: string }[] = [
  { value: 'g', label: 'Gramas (g)' },
  { value: 'kg', label: 'Quilos (kg)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'l', label: 'Litros (l)' },
  { value: 'un', label: 'Unidades (un)' },
  { value: 'pct', label: 'Pacote (pct)' },
];

const baseFactor = (unit: Unit) => (unit === 'kg' || unit === 'l' ? 1000 : 1);

const Inventory: React.FC<InventoryProps> = ({ ingredients, currency, onSave, onDelete }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isAdding, setIsAdding] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [purchaseFor, setPurchaseFor] = React.useState<Ingredient | null>(null);
  const [purchase, setPurchase] = React.useState({ quantity: '', totalPaid: '', supplier: '' });
  const [form, setForm] = React.useState<Partial<Ingredient>>({
    name: '',
    unit: 'kg',
    packageSize: 1,
    packagePrice: 0,
    stock: 0,
    minStock: 1,
  });

  const symbol = CURRENCY_SYMBOLS[currency];
  const fmt = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const openPurchase = (ing: Ingredient) => {
    setPurchaseFor(ing);
    setPurchase({ quantity: '', totalPaid: '', supplier: ing.supplier || '' });
  };

  const savePurchase = () => {
    if (!purchaseFor) return;
    const qty = Number(purchase.quantity);
    const paid = Number(purchase.totalPaid);
    if (!(qty > 0) || !(paid > 0)) return;
    const f = baseFactor(purchaseFor.unit);
    const currentStock = Math.max(Number(purchaseFor.stock) || 0, 0);
    const oldCost = Number(purchaseFor.costPerUnit) || 0;
    const purchaseCost = paid / (qty * f);
    // Custo médio ponderado entre o stock existente e a nova compra
    const newCost = (currentStock * f * oldCost + paid) / ((currentStock + qty) * f);
    const record = {
      id: 'pur-' + Date.now(),
      date: new Date().toISOString(),
      supplier: purchase.supplier.trim() || undefined,
      quantity: qty,
      totalPaid: paid,
      previousCostPerUnit: oldCost,
      newCostPerUnit: newCost,
      purchaseCostPerUnit: purchaseCost,
    };
    onSave({
      ...purchaseFor,
      stock: currentStock + qty,
      costPerUnit: newCost,
      packageSize: qty,
      packagePrice: paid,
      supplier: record.supplier || purchaseFor.supplier,
      purchases: [...(purchaseFor.purchases || []), record].slice(-50),
      updatedAt: record.date,
    });
    setPurchaseFor(null);
  };

  const filteredIngredients = ingredients.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = ingredients.filter(i => i.stock <= i.minStock);

  const openForm = (ingredient?: Ingredient) => {
    if (ingredient) {
      setForm(ingredient);
      setEditingId(ingredient.id);
    } else {
      setForm({
        name: '',
        unit: 'kg',
        packageSize: 1,
        packagePrice: 0,
        stock: 0,
        minStock: 1,
      });
      setEditingId(null);
    }
    setIsAdding(true);
  };

  const handleSave = () => {
    if (!form.name) return;
    
    const isMetric = form.unit === 'kg' || form.unit === 'l';
    const costPerUnit = isMetric 
      ? (Number(form.packagePrice) / (Number(form.packageSize) * 1000))
      : (Number(form.packagePrice) / Number(form.packageSize));

    onSave({
      id: editingId || 'ing-' + Date.now(),
      name: form.name,
      unit: form.unit as Unit,
      packageSize: Number(form.packageSize),
      packagePrice: Number(form.packagePrice),
      costPerUnit,
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      supplier: form.supplier,
      purchases: form.purchases,
      updatedAt: new Date().toISOString(),
    });
    setIsAdding(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Estoque de Insumos</h2>
          <p className="text-muted-foreground mt-1">Gerencie seus ingredientes e custos.</p>
        </div>
        <button 
          onClick={() => openForm()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 active:scale-95"
        >
          <Plus size={20} />
          Novo Insumo
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="text-primary shrink-0 mt-0.5" size={20} />
          <div>
            <p className="font-bold text-sm">Atenção: {lowStockItems.length} item(s) com estoque baixo</p>
            <p className="text-sm text-muted-foreground">
              {lowStockItems.map(i => i.name).join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
        <input 
          type="text"
          placeholder="Buscar insumos..."
          className="w-full bg-secondary border border-border rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Inventory List */}
      {filteredIngredients.length === 0 ? (
        <div className="glass rounded-[2rem] p-12 text-center">
          <Package size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Nenhum insumo cadastrado</h3>
          <p className="text-muted-foreground mb-6">Adicione seus ingredientes para começar a calcular custos.</p>
          <button 
            onClick={() => openForm()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl"
          >
            <Plus size={18} className="inline mr-2" />
            Adicionar Insumo
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredIngredients.map((ing) => (
            <div 
              key={ing.id} 
              className={`glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-primary/50 transition-all ${
                ing.stock <= ing.minStock ? 'border-primary/50' : ''
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold truncate">{ing.name}</h3>
                  {ing.stock <= ing.minStock && (
                    <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs font-bold rounded-full">
                      Baixo
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {symbol} {ing.packagePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / {ing.packageSize}{ing.unit}
                </p>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Estoque</p>
                  <p className="font-bold">
                    {parseFloat(Number(ing.stock).toFixed(3))} {ing.unit}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">Custo/un</p>
                  <p className="font-bold text-primary">
                    {symbol} {ing.costPerUnit.toFixed(4)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openPurchase(ing)}
                    className="px-3 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all flex items-center gap-1 text-sm font-semibold"
                    title="Registar compra"
                  >
                    <ShoppingCart size={16} />
                    <span className="hidden sm:inline">Compra</span>
                  </button>
                  <button 
                    onClick={() => openForm(ing)}
                    className="p-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-all"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => onDelete(ing.id)}
                    className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsAdding(false)} />
          <div className="relative bg-card border border-border rounded-[2rem] w-full max-w-lg p-6 md:p-8 animate-fade-in">
            <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full">
              <X size={20} />
            </button>

            <h3 className="text-2xl font-bold mb-6">
              {editingId ? 'Editar Insumo' : 'Novo Insumo'}
            </h3>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Nome do Insumo</label>
                <input 
                  type="text"
                  className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Ex: Farinha de Trigo"
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Unidade</label>
                  <select 
                    className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value as Unit })}
                  >
                    {UNITS.map(u => (
                      <option key={u.value} value={u.value}>{u.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Tamanho da Embalagem</label>
                  <input 
                    type="number"
                    step="0.01"
                    className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="1"
                    value={form.packageSize || ''}
                    onChange={(e) => setForm({ ...form, packageSize: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Preço da Embalagem ({symbol})</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="0.00"
                  value={form.packagePrice || ''}
                  onChange={(e) => setForm({ ...form, packagePrice: Number(e.target.value) })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Estoque Atual ({form.unit})</label>
                  <input 
                    type="number"
                    step="0.01"
                    className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="0"
                    value={form.stock || ''}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Estoque Mínimo ({form.unit})</label>
                  <input 
                    type="number"
                    step="0.01"
                    className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="1"
                    value={form.minStock || ''}
                    onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-4 text-muted-foreground font-bold hover:text-foreground transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95"
                >
                  Salvar Insumo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Modal */}
      {purchaseFor && (() => {
        const qty = Number(purchase.quantity);
        const paid = Number(purchase.totalPaid);
        const f = baseFactor(purchaseFor.unit);
        const stock = Math.max(Number(purchaseFor.stock) || 0, 0);
        const preview = qty > 0 && paid > 0
          ? (stock * f * purchaseFor.costPerUnit + paid) / ((stock + qty) * f)
          : null;
        const change = preview !== null && purchaseFor.costPerUnit > 0
          ? ((preview - purchaseFor.costPerUnit) / purchaseFor.costPerUnit) * 100
          : null;
        const history = [...(purchaseFor.purchases || [])].reverse().slice(0, 5);
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setPurchaseFor(null)} />
            <div className="relative bg-card border border-border rounded-[2rem] w-full max-w-lg p-6 md:p-8 animate-fade-in max-h-[90vh] overflow-y-auto">
              <button onClick={() => setPurchaseFor(null)} className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full" aria-label="Fechar">
                <X size={20} />
              </button>
              <h3 className="text-2xl font-bold">Registar compra</h3>
              <p className="text-sm text-muted-foreground mb-6">{purchaseFor.name} · stock actual {parseFloat(stock.toFixed(3))} {purchaseFor.unit}</p>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Fornecedor</label>
                  <input className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50" placeholder="Ex: Fornecedor A" value={purchase.supplier} onChange={(e) => setPurchase({ ...purchase, supplier: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Quantidade ({purchaseFor.unit})</label>
                    <input type="number" step="0.01" min="0" className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50" value={purchase.quantity} onChange={(e) => setPurchase({ ...purchase, quantity: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground uppercase">Total pago ({symbol})</label>
                    <input type="number" step="0.01" min="0" className="w-full bg-secondary border border-border rounded-2xl p-4 outline-none focus:ring-2 focus:ring-primary/50" value={purchase.totalPaid} onChange={(e) => setPurchase({ ...purchase, totalPaid: e.target.value })} />
                  </div>
                </div>
                {preview !== null && (
                  <div className="bg-secondary/50 border border-border rounded-2xl p-4 text-sm space-y-1">
                    <p>Preço desta compra: <strong>{symbol} {fmt(paid / qty)}</strong> / {purchaseFor.unit}</p>
                    <p>Novo custo médio: <strong>{symbol} {fmt(preview * f)}</strong> / {purchaseFor.unit}</p>
                    {change !== null && Math.abs(change) >= 0.1 && (
                      <p className={change > 0 ? 'text-destructive font-semibold' : 'text-primary font-semibold'}>
                        {change > 0 ? 'Aumento' : 'Redução'} de {Math.abs(change).toFixed(1)}% no custo — as fichas técnicas serão recalculadas.
                      </p>
                    )}
                  </div>
                )}
                {history.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Últimas compras</p>
                    <ul className="space-y-1 text-sm">
                      {history.map((p) => (
                        <li key={p.id} className="flex justify-between gap-2 border-b border-border/50 py-1">
                          <span className="truncate">{new Date(p.date).toLocaleDateString('pt-AO')} · {p.supplier || 'Sem fornecedor'}</span>
                          <span className="tabular-nums font-medium">{symbol} {fmt(p.purchaseCostPerUnit * f)}/{purchaseFor.unit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex gap-4 pt-2">
                  <button onClick={() => setPurchaseFor(null)} className="flex-1 py-4 text-muted-foreground font-bold hover:text-foreground">Cancelar</button>
                  <button onClick={savePurchase} disabled={!(qty > 0 && paid > 0)} className="flex-1 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 disabled:opacity-50 shadow-lg shadow-primary/20">Registar compra</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Inventory;
