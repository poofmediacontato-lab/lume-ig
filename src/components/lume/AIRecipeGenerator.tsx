import React, { useState } from 'react';
import { X, Sparkles, Loader2, ChefHat, Wand2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Ingredient, Recipe } from '@/types';
import { toast } from 'sonner';

interface AIRecipeGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onRecipeGenerated: (recipe: Partial<Recipe>) => void;
  ingredients: Ingredient[];
}

interface GeneratedIngredient {
  name: string;
  quantity: number;
  unit: string;
}

const AIRecipeGenerator: React.FC<AIRecipeGeneratorProps> = ({ 
  isOpen, 
  onClose, 
  onRecipeGenerated,
  ingredients 
}) => {
  const [recipeName, setRecipeName] = useState('');
  const [recipeType, setRecipeType] = useState('');
  const [useStockIngredients, setUseStockIngredients] = useState(false);
  const [loading, setLoading] = useState(false);

  const recipeTypes = [
    'Doce', 'Salgado', 'Bolo', 'Torta', 'Bebida', 'Pão', 'Confeitaria'
  ];

  const handleGenerate = async () => {
    if (!recipeName.trim()) {
      toast.error('Digite o nome da receita');
      return;
    }

    setLoading(true);
    try {
      const availableIngredients = useStockIngredients 
        ? ingredients.map(i => i.name) 
        : [];

      const { data, error } = await supabase.functions.invoke('generate-recipe', {
        body: { 
          recipeName: recipeName.trim(), 
          recipeType,
          availableIngredients 
        },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      const generated = data.recipe;
      
      // Map generated ingredients to existing stock ingredients where possible
      const mappedIngredients = generated.ingredients?.map((genIng: GeneratedIngredient) => {
        const matchedIngredient = ingredients.find(
          i => i.name.toLowerCase().includes(genIng.name.toLowerCase()) ||
               genIng.name.toLowerCase().includes(i.name.toLowerCase())
        );
        
        return matchedIngredient 
          ? { ingredientId: matchedIngredient.id, quantity: genIng.quantity }
          : null;
      }).filter(Boolean) || [];

      const newRecipe: Partial<Recipe> = {
        name: recipeName.trim(),
        description: generated.description || '',
        category: generated.category || 'Geral',
        ingredients: mappedIngredients,
        prepTime: generated.prepTime || 30,
        validity: generated.validity || 3,
        yield: generated.yield || 1,
        yieldUnit: generated.yieldUnit || 'Unidades',
        packagingCost: 0,
        extraCost: 0,
        desiredMargin: 0.5,
        marketingPitch: generated.marketingTip || '',
      };

      toast.success('Ficha técnica gerada com sucesso!');
      onRecipeGenerated(newRecipe);
      handleClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar receita';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setRecipeName('');
    setRecipeType('');
    setUseStockIngredients(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm" 
          onClick={handleClose} 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-card border border-border rounded-[2rem] w-full max-w-md p-6 md:p-8"
        >
          <button 
            onClick={handleClose} 
            className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
              <Sparkles size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Criação por IA</h3>
              <p className="text-sm text-muted-foreground">Gere fichas técnicas instantaneamente</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Recipe Name Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nome da Receita *</label>
              <div className="relative">
                <ChefHat size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={recipeName}
                  onChange={(e) => setRecipeName(e.target.value)}
                  placeholder="Ex: Bolo de Chocolate, Brigadeiro..."
                  className="w-full bg-secondary border border-border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Recipe Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo (opcional)</label>
              <div className="flex flex-wrap gap-2">
                {recipeTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setRecipeType(recipeType === type ? '' : type)}
                    disabled={loading}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      recipeType === type 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary hover:bg-secondary/80 text-foreground'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Use Stock Ingredients */}
            <label className="flex items-center gap-3 p-4 bg-secondary/50 rounded-xl cursor-pointer hover:bg-secondary/70 transition-colors">
              <input
                type="checkbox"
                checked={useStockIngredients}
                onChange={(e) => setUseStockIngredients(e.target.checked)}
                disabled={loading || ingredients.length === 0}
                className="w-5 h-5 rounded accent-primary"
              />
              <div className="flex-1">
                <p className="font-medium text-sm">Usar ingredientes do estoque</p>
                <p className="text-xs text-muted-foreground">
                  {ingredients.length > 0 
                    ? `${ingredients.length} ingredientes disponíveis`
                    : 'Nenhum ingrediente cadastrado'
                  }
                </p>
              </div>
            </label>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || !recipeName.trim()}
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Gerando ficha técnica...
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  Gerar Ficha Técnica
                </>
              )}
            </button>

            <p className="text-xs text-center text-muted-foreground">
              A IA criará uma ficha técnica completa com ingredientes, custos estimados e dicas de venda.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AIRecipeGenerator;
