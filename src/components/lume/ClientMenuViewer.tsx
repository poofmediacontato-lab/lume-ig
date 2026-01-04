import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Clock, Utensils, Sparkles } from 'lucide-react';
import { Recipe, Ingredient, BusinessConfig } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface ClientMenuViewerProps {
  isOpen: boolean;
  onClose: () => void;
  recipes: Recipe[];
  ingredients: Ingredient[];
  config: BusinessConfig;
}

const ClientMenuViewer: React.FC<ClientMenuViewerProps> = ({
  isOpen,
  onClose,
  recipes,
  ingredients,
  config,
}) => {
  const symbol = CURRENCY_SYMBOLS[config.currency];
  const pinnedRecipes = recipes.filter(r => r.isPinned);
  
  const groupedByCategory = pinnedRecipes.reduce((acc, recipe) => {
    const category = recipe.category || 'Outros';
    if (!acc[category]) acc[category] = [];
    acc[category].push(recipe);
    return acc;
  }, {} as Record<string, Recipe[]>);

  const calculateRecipePrice = (recipe: Recipe) => {
    let ingCost = 0;
    recipe.ingredients?.forEach(ri => {
      const ing = ingredients.find(i => i.id === ri.ingredientId);
      if (ing) {
        ingCost += Number(ing.costPerUnit) * Number(ri.quantity);
      }
    });
    const packagingCost = Number(recipe.packagingCost) || 0;
    const extraCost = Number(recipe.extraCost) || 0;
    const totalCost = ingCost + packagingCost + extraCost;
    const yieldCount = Number(recipe.yield) || 1;
    const margin = Number(recipe.desiredMargin) || 0.5;
    const suggestedPrice = totalCost / (1 - margin);
    return suggestedPrice / yieldCount;
  };

  const handleWhatsAppOrder = (recipe: Recipe) => {
    const price = calculateRecipePrice(recipe);
    const message = encodeURIComponent(
      `Olá! Gostaria de fazer um pedido:\n\n` +
      `📦 *${recipe.name}*\n` +
      `💰 Preço: ${symbol} ${price.toFixed(2)}\n\n` +
      `Aguardo confirmação!`
    );
    const whatsappNumber = config.whatsapp?.replace(/\D/g, '') || '';
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] overflow-y-auto"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/95" onClick={onClose} />
        
        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="relative min-h-screen"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-gradient-to-b from-black via-black/95 to-transparent pb-8">
            <div className="flex items-center justify-between p-6">
              <div>
                <h1 className="font-serif text-4xl md:text-5xl font-bold text-white tracking-tight">
                  {config.name || 'Cardápio'}
                </h1>
                <p className="text-amber-400/80 mt-2 font-light tracking-wide text-sm uppercase">
                  Menu Exclusivo
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all"
              >
                <X size={24} className="text-white" />
              </button>
            </div>
          </div>

          {/* Menu Content */}
          <div className="px-6 pb-12 max-w-4xl mx-auto space-y-12">
            {pinnedRecipes.length === 0 ? (
              <div className="text-center py-20">
                <Sparkles size={48} className="mx-auto text-amber-400/50 mb-4" />
                <h3 className="text-xl font-serif text-white mb-2">Nenhum prato selecionado</h3>
                <p className="text-white/50">Fixe pratos no cardápio para exibi-los aqui.</p>
              </div>
            ) : (
              Object.entries(groupedByCategory).map(([category, categoryRecipes]) => (
                <div key={category} className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                    <h2 className="font-serif text-2xl text-amber-400 tracking-wide uppercase">
                      {category}
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
                  </div>

                  <div className="space-y-8">
                    {categoryRecipes.map((recipe, idx) => (
                      <motion.div
                        key={recipe.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="group"
                      >
                        {recipe.imageUrl && (
                          <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden mb-6">
                            <img
                              src={recipe.imageUrl}
                              alt={recipe.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                            <div className="absolute bottom-6 left-6 right-6">
                              <p className="font-serif text-3xl text-white font-bold">
                                {recipe.name}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {!recipe.imageUrl && (
                          <h3 className="font-serif text-2xl text-white font-bold mb-3">
                            {recipe.name}
                          </h3>
                        )}

                        <div className="space-y-4">
                          {recipe.marketingPitch && (
                            <p className="text-white/70 text-lg font-light leading-relaxed italic">
                              "{recipe.marketingPitch}"
                            </p>
                          )}
                          
                          {recipe.description && !recipe.marketingPitch && (
                            <p className="text-white/70 text-lg font-light leading-relaxed">
                              {recipe.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-white/50 text-sm">
                            <span className="flex items-center gap-1.5">
                              <Clock size={14} className="text-amber-400/70" />
                              {recipe.prepTime}min
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Utensils size={14} className="text-amber-400/70" />
                              {recipe.yield} {recipe.yieldUnit}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-white/10">
                            <p className="font-serif text-3xl text-amber-400 font-bold">
                              {symbol} {calculateRecipePrice(recipe).toFixed(2)}
                            </p>
                            <button
                              onClick={() => handleWhatsAppOrder(recipe)}
                              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg shadow-green-500/30 active:scale-95"
                            >
                              <MessageCircle size={18} />
                              Pedir via WhatsApp
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="text-center py-8 border-t border-white/10">
            <p className="text-white/30 text-sm font-light">
              Powered by <span className="text-amber-400">Lume</span>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientMenuViewer;
