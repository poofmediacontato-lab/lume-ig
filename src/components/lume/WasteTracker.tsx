import React from 'react';
import { Trash2, Plus, AlertCircle, TrendingDown } from 'lucide-react';
import { WasteRecord, Ingredient, Recipe, BusinessConfig, Unit } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface WasteTrackerProps {
  wasteRecords: WasteRecord[];
  setWasteRecords: React.Dispatch<React.SetStateAction<WasteRecord[]>>;
  ingredients: Ingredient[];
  recipes: Recipe[];
  config: BusinessConfig;
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
}

const WASTE_REASONS = {
  expired: 'Vencimento',
  prep_error: 'Erro de Preparo',
  dropped: 'Queda/Acidente',
  other: 'Outro',
} as const;

const WasteTracker: React.FC<WasteTrackerProps> = ({ 
  wasteRecords, 
  setWasteRecords, 
  ingredients, 
  recipes, 
  config,
  setIngredients,
}) => {
  const [wasteType, setWasteType] = React.useState<'ingredient' | 'recipe'>('ingredient');
  const [selectedId, setSelectedId] = React.useState('');
  const [quantity, setQuantity] = React.useState(1);
  const [reason, setReason] = React.useState<WasteRecord['reason']>('expired');
  const [notes, setNotes] = React.useState('');

  const symbol = CURRENCY_SYMBOLS[config.currency];

  const calculateCost = (): number => {
    if (wasteType === 'ingredient') {
      const ing = ingredients.find(i => i.id === selectedId);
      if (!ing) return 0;
      return ing.costPerUnit * quantity;
    } else {
      const recipe = recipes.find(r => r.id === selectedId);
      return (recipe?.totalCost || 0) * quantity;
    }
  };

  const getUnit = (): Unit => {
    if (wasteType === 'ingredient') {
      const ing = ingredients.find(i => i.id === selectedId);
      return ing?.unit || 'un';
    }
    return 'un';
  };

  const getName = (): string => {
    if (wasteType === 'ingredient') {
      return ingredients.find(i => i.id === selectedId)?.name || '';
    }
    return recipes.find(r => r.id === selectedId)?.name || '';
  };

  const applyStockDeduction = (record: WasteRecord, sign: 1 | -1) => {
    // sign = 1 -> deduzir do estoque; sign = -1 -> repor (ao remover registo)
    if (record.ingredientId) {
      const ing = ingredients.find(i => i.id === record.ingredientId);
      if (!ing) return;
      // record.quantity está na unidade do ingrediente (g/ml/un/kg/l)
      // o stock é guardado em kg/l/un (mesma unidade que aparece). Usamos record.quantity diretamente.
      setIngredients(prev => prev.map(i =>
        i.id === ing.id
          ? { ...i, stock: Math.max(0, Number(i.stock) - sign * record.quantity) }
          : i
      ));
    } else if (record.recipeId) {
      const recipe = recipes.find(r => r.id === record.recipeId);
      if (!recipe) return;
      const recipeYield = recipe.yield || 1;
      recipe.ingredients.forEach(ri => {
        const ing = ingredients.find(i => i.id === ri.ingredientId);
        if (!ing) return;
        const isMetric = ing.unit === 'kg' || ing.unit === 'l';
        const divisor = isMetric ? 1000 : 1;
        const deductionPerUnit = ri.quantity / divisor / recipeYield;
        const deduction = deductionPerUnit * record.quantity;
        setIngredients(prev => prev.map(i =>
          i.id === ing.id
            ? { ...i, stock: Math.max(0, Number(i.stock) - sign * deduction) }
            : i
        ));
      });
    }
  };

  const addWasteRecord = () => {
    if (!selectedId || quantity <= 0) return;

    const record: WasteRecord = {
      id: 'waste-' + Date.now(),
      ingredientId: wasteType === 'ingredient' ? selectedId : undefined,
      recipeId: wasteType === 'recipe' ? selectedId : undefined,
      name: getName(),
      quantity,
      unit: getUnit(),
      reason,
      cost: calculateCost(),
      timestamp: new Date().toISOString(),
      notes: notes || undefined,
    };

    setWasteRecords([record, ...wasteRecords]);
    applyStockDeduction(record, 1);
    setSelectedId('');
    setQuantity(1);
    setNotes('');
  };

  const removeRecord = (id: string) => {
    const record = wasteRecords.find(r => r.id === id);
    if (record) applyStockDeduction(record, -1);
    setWasteRecords(wasteRecords.filter(r => r.id !== id));
  };

  // Estatísticas
  const totalWasteCost = wasteRecords.reduce((acc, r) => acc + r.cost, 0);
  const thisMonthRecords = wasteRecords.filter(r => {
    const date = new Date(r.timestamp);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });
  const monthlyWasteCost = thisMonthRecords.reduce((acc, r) => acc + r.cost, 0);

  const reasonStats = wasteRecords.reduce((acc, r) => {
    acc[r.reason] = (acc[r.reason] || 0) + r.cost;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Registros Totais</p>
          <p className="text-2xl font-bold">{wasteRecords.length}</p>
        </div>
        <div className="glass p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Custo Mensal</p>
          <p className="text-2xl font-bold text-destructive">{symbol} {monthlyWasteCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <div className="glass p-6 rounded-2xl">
          <p className="text-sm text-muted-foreground mb-1">Custo Total</p>
          <p className="text-2xl font-bold">{symbol} {totalWasteCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
      </div>

      {/* Form */}
      <div className="glass rounded-2xl p-4">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <AlertCircle size={18} className="text-destructive" />
          Registrar Desperdício
        </h3>
        
        {/* Type Toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setWasteType('ingredient'); setSelectedId(''); }}
            className={`flex-1 py-2 px-4 rounded-xl font-medium transition-all ${
              wasteType === 'ingredient' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            Insumo
          </button>
          <button
            onClick={() => { setWasteType('recipe'); setSelectedId(''); }}
            className={`flex-1 py-2 px-4 rounded-xl font-medium transition-all ${
              wasteType === 'recipe' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            Produto Pronto
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            className="bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            <option value="">Selecione...</option>
            {wasteType === 'ingredient' 
              ? ingredients.map(i => <option key={i.id} value={i.id}>{i.name}</option>)
              : recipes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)
            }
          </select>
          
          <input
            type="number"
            min="0.1"
            step="0.1"
            placeholder="Quantidade"
            className="bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
          
          <select
            className="bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={reason}
            onChange={(e) => setReason(e.target.value as WasteRecord['reason'])}
          >
            {Object.entries(WASTE_REASONS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>

          <button
            onClick={addWasteRecord}
            disabled={!selectedId}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Plus size={18} />
            Registrar
          </button>
        </div>

        <input
          type="text"
          placeholder="Observações (opcional)"
          className="w-full mt-3 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {selectedId && (
          <p className="mt-2 text-sm text-muted-foreground">
            Custo estimado: <span className="text-destructive font-medium">{symbol} {calculateCost().toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </p>
        )}
      </div>

      {/* Reason Breakdown */}
      {Object.keys(reasonStats).length > 0 && (
        <div className="glass rounded-2xl p-4">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <TrendingDown size={18} className="text-primary" />
            Perdas por Motivo
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(WASTE_REASONS).map(([key, label]) => (
              <div key={key} className="bg-secondary/50 rounded-xl p-3 text-center">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="font-bold text-destructive">
                  {symbol} {(reasonStats[key] || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Records List */}
      {wasteRecords.length === 0 ? (
        <div className="glass rounded-[2rem] p-12 text-center">
          <Trash2 size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Sem registros de desperdício</h3>
          <p className="text-muted-foreground">
            Registre desperdícios para acompanhar perdas e ajustar seu lucro real.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {wasteRecords.slice(0, 20).map((record) => (
            <div key={record.id} className="glass rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-destructive/20 flex items-center justify-center">
                <Trash2 size={18} className="text-destructive" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium">{record.name}</p>
                <p className="text-sm text-muted-foreground">
                  {record.quantity} {record.unit} • {WASTE_REASONS[record.reason]} • {new Date(record.timestamp).toLocaleDateString('pt-BR')}
                </p>
                {record.notes && <p className="text-xs text-muted-foreground mt-1">{record.notes}</p>}
              </div>
              
              <p className="font-bold text-destructive">{symbol} {record.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              
              <button
                onClick={() => removeRecord(record.id)}
                className="p-2 bg-secondary hover:bg-secondary/80 rounded-lg transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WasteTracker;
