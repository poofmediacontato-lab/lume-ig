import React from 'react';
import { ClipboardList, Plus, Trash2, ChefHat } from 'lucide-react';
import { Recipe, Ingredient, BusinessConfig, ProductionPlanItem } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface ProductionPlanProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  config: BusinessConfig;
}

const ProductionPlan: React.FC<ProductionPlanProps> = ({ recipes, ingredients, config }) => {
  const [planItems, setPlanItems] = React.useState<ProductionPlanItem[]>([]);
  const [selectedRecipe, setSelectedRecipe] = React.useState('');
  const [quantity, setQuantity] = React.useState(1);

  const symbol = CURRENCY_SYMBOLS[config.currency];

  const addToPlan = () => {
    if (!selectedRecipe || quantity <= 0) return;
    
    const existing = planItems.find(p => p.recipeId === selectedRecipe);
    if (existing) {
      setPlanItems(planItems.map(p => 
        p.recipeId === selectedRecipe 
          ? { ...p, quantity: p.quantity + quantity }
          : p
      ));
    } else {
      setPlanItems([...planItems, { recipeId: selectedRecipe, quantity }]);
    }
    setSelectedRecipe('');
    setQuantity(1);
  };

  const removeFromPlan = (recipeId: string) => {
    setPlanItems(planItems.filter(p => p.recipeId !== recipeId));
  };

  // Calcular insumos necessários
  const calculateIngredients = () => {
    const ingredientMap: Record<string, { name: string; quantity: number; unit: string; cost: number }> = {};

    planItems.forEach(planItem => {
      const recipe = recipes.find(r => r.id === planItem.recipeId);
      if (!recipe) return;

      recipe.ingredients.forEach(ri => {
        const ing = ingredients.find(i => i.id === ri.ingredientId);
        if (!ing) return;

        const totalQty = ri.quantity * planItem.quantity;
        
        if (ingredientMap[ing.id]) {
          ingredientMap[ing.id].quantity += totalQty;
          ingredientMap[ing.id].cost += ing.costPerUnit * totalQty;
        } else {
          ingredientMap[ing.id] = {
            name: ing.name,
            quantity: totalQty,
            unit: ing.unit === 'kg' || ing.unit === 'l' ? (ing.unit === 'kg' ? 'g' : 'ml') : ing.unit,
            cost: ing.costPerUnit * totalQty,
          };
        }
      });
    });

    return Object.values(ingredientMap);
  };

  const ingredientsList = calculateIngredients();
  const totalCost = ingredientsList.reduce((acc, i) => acc + i.cost, 0);

  return (
    <div className="space-y-6">
      {/* Add Recipe to Plan */}
      <div className="glass rounded-2xl p-4">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <ChefHat size={18} className="text-primary" />
          Adicionar ao Plano
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            className="flex-1 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={selectedRecipe}
            onChange={(e) => setSelectedRecipe(e.target.value)}
          >
            <option value="">Selecione uma receita...</option>
            {recipes.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            placeholder="Qtd"
            className="w-24 bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
          <button
            onClick={addToPlan}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Plus size={18} />
            Adicionar
          </button>
        </div>
      </div>

      {/* Plan Items */}
      {planItems.length > 0 && (
        <div className="glass rounded-2xl p-4">
          <h3 className="font-bold mb-3">Produção Planejada</h3>
          <div className="space-y-2">
            {planItems.map(item => {
              const recipe = recipes.find(r => r.id === item.recipeId);
              return (
                <div key={item.recipeId} className="flex items-center justify-between bg-secondary/50 rounded-xl p-3">
                  <div>
                    <p className="font-medium">{recipe?.name}</p>
                    <p className="text-sm text-muted-foreground">{item.quantity} unidades</p>
                  </div>
                  <button
                    onClick={() => removeFromPlan(item.recipeId)}
                    className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ingredients Breakdown - Mise en Place */}
      {ingredientsList.length > 0 ? (
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-2">
              <ClipboardList size={18} className="text-primary" />
              Mise en Place - Insumos Necessários
            </h3>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Custo Total</p>
              <p className="text-xl font-bold text-primary">{symbol} {totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Insumo</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Quantidade</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Custo</th>
                </tr>
              </thead>
              <tbody>
                {ingredientsList.map((ing, idx) => (
                  <tr key={idx} className="border-b border-border/50">
                    <td className="py-3 px-2 font-medium">{ing.name}</td>
                    <td className="py-3 px-2 text-right">{ing.quantity.toFixed(1)} {ing.unit}</td>
                    <td className="py-3 px-2 text-right">{symbol} {ing.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass rounded-[2rem] p-12 text-center">
          <ClipboardList size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Plano de Produção</h3>
          <p className="text-muted-foreground">
            Selecione as receitas que pretende produzir hoje para ver a lista de insumos necessários.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductionPlan;
