import React from 'react';
import { X, Plus, Minus, Zap } from 'lucide-react';
import { Recipe } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface RegisterSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipes: Recipe[];
  currency: string;
  onConfirm: (recipeId: string, quantity: number, extras?: { clientNIF?: string }) => void;
}

const RegisterSaleModal: React.FC<RegisterSaleModalProps> = ({ 
  isOpen, 
  onClose, 
  recipes, 
  currency, 
  onConfirm 
}) => {
  const [selectedRecipe, setSelectedRecipe] = React.useState<string>('');
  const [quantity, setQuantity] = React.useState(1);
  const [clientNIF, setClientNIF] = React.useState('');

  const symbol = CURRENCY_SYMBOLS[currency];
  const recipe = recipes.find(r => r.id === selectedRecipe);

  React.useEffect(() => {
    if (isOpen && recipes.length > 0) {
      setSelectedRecipe(recipes[0].id);
      setQuantity(1);
      setClientNIF('');
    }
  }, [isOpen, recipes]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedRecipe && quantity > 0) {
      onConfirm(selectedRecipe, quantity, { clientNIF: clientNIF.trim() || undefined });
      onClose();
    }
  };

  const totalRevenue = recipe ? (recipe.suggestedPrice || 0) * quantity : 0;
  const totalCost = recipe ? (recipe.totalCost || 0) * quantity : 0;
  const profit = totalRevenue - totalCost;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-[2rem] w-full max-w-md p-6 md:p-8 animate-fade-in">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full">
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
            <Zap size={24} fill="currentColor" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Registrar Venda</h3>
            <p className="text-sm text-muted-foreground">Selecione o produto e quantidade</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Recipe Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase">Produto</label>
            <select 
              className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
              value={selectedRecipe}
              onChange={(e) => setSelectedRecipe(e.target.value)}
            >
              {recipes.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} - {symbol} {(r.suggestedPrice || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase">Quantidade</label>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center hover:bg-secondary/80 transition-all"
              >
                <Minus size={20} />
              </button>
              <input 
                type="number"
                min="1"
                className="flex-1 bg-secondary border border-border rounded-xl p-4 text-center text-2xl font-bold outline-none focus:ring-2 focus:ring-primary/50"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              />
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center hover:bg-secondary/80 transition-all"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>

          {/* Client NIF */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted-foreground uppercase">NIF do Cliente (opcional)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="Ex: 5417865432"
              className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
              value={clientNIF}
              onChange={(e) => setClientNIF(e.target.value)}
            />
          </div>

          {/* Preview */}
          {recipe && (
            <div className="bg-secondary/50 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Receita Bruta</span>
                <span className="font-bold">{symbol} {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Custo Total</span>
                <span className="font-medium text-muted-foreground">- {symbol} {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-border">
                <span className="font-bold">Lucro Líquido</span>
                <span className="font-bold text-primary text-xl">{symbol} {profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            <button 
              onClick={onClose}
              className="flex-1 py-4 text-muted-foreground font-bold hover:text-foreground transition-colors"
            >
              Cancelar
            </button>
            <button 
              onClick={handleConfirm}
              disabled={!selectedRecipe || quantity < 1}
              className="flex-1 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirmar Venda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterSaleModal;
