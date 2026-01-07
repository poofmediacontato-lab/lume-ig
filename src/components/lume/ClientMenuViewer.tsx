import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Utensils, Sparkles, Download } from 'lucide-react';
import { Recipe, Ingredient, BusinessConfig } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';
import lumeLogo from '@/assets/lume-logo.png';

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
  const printRef = useRef<HTMLDivElement>(null);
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

  const handleExportPDF = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] overflow-y-auto print:static print:overflow-visible"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/95 print:bg-white" onClick={onClose} />
        
        {/* Content */}
        <motion.div
          ref={printRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="relative min-h-screen print:min-h-0 print:bg-white"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-gradient-to-b from-black via-black/95 to-transparent pb-8 print:static print:bg-white print:from-white print:via-white print:to-white print:pb-4">
            <div className="flex items-center justify-between p-6 print:px-8">
              <div>
                <h1 className="font-serif text-4xl md:text-5xl font-bold text-white print:text-gray-900 tracking-tight">
                  {config.name || 'Cardápio'}
                </h1>
                <p className="text-amber-400/80 print:text-amber-600 mt-2 font-light tracking-wide text-sm uppercase">
                  Menu Exclusivo
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-full font-medium transition-all"
                >
                  <Download size={18} />
                  Exportar PDF
                </button>
                <button
                  onClick={onClose}
                  className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-all"
                >
                  <X size={24} className="text-white" />
                </button>
              </div>
            </div>
          </div>

          {/* Menu Content */}
          <div className="px-6 pb-12 max-w-4xl mx-auto space-y-12 print:px-8 print:pb-8 print:space-y-8">
            {pinnedRecipes.length === 0 ? (
              <div className="text-center py-20 no-print">
                <Sparkles size={48} className="mx-auto text-amber-400/50 mb-4" />
                <h3 className="text-xl font-serif text-white mb-2">Nenhum prato selecionado</h3>
                <p className="text-white/50">Fixe pratos no cardápio para exibi-los aqui.</p>
              </div>
            ) : (
              Object.entries(groupedByCategory).map(([category, categoryRecipes]) => (
                <div key={category} className="space-y-6 print:space-y-4 print:break-inside-avoid">
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent print:via-amber-500/50" />
                    <h2 className="font-serif text-2xl text-amber-400 print:text-amber-600 tracking-wide uppercase">
                      {category}
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent print:via-amber-500/50" />
                  </div>

                  <div className="space-y-8 print:space-y-4">
                    {categoryRecipes.map((recipe, idx) => (
                      <motion.div
                        key={recipe.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="group print:break-inside-avoid"
                      >
                        {recipe.imageUrl && (
                          <div className="relative h-64 md:h-80 print:h-48 rounded-3xl print:rounded-xl overflow-hidden mb-6 print:mb-3">
                            <img
                              src={recipe.imageUrl}
                              alt={recipe.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 print:group-hover:scale-100"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent print:from-black/60" />
                            <div className="absolute bottom-6 left-6 right-6 print:bottom-3 print:left-3 print:right-3">
                              <p className="font-serif text-3xl print:text-xl text-white font-bold">
                                {recipe.name}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {!recipe.imageUrl && (
                          <h3 className="font-serif text-2xl print:text-xl text-white print:text-gray-900 font-bold mb-3 print:mb-2">
                            {recipe.name}
                          </h3>
                        )}

                        <div className="space-y-4 print:space-y-2">
                          {recipe.marketingPitch && (
                            <p className="text-white/70 print:text-gray-600 text-lg print:text-sm font-light leading-relaxed italic">
                              "{recipe.marketingPitch}"
                            </p>
                          )}
                          
                          {recipe.description && !recipe.marketingPitch && (
                            <p className="text-white/70 print:text-gray-600 text-lg print:text-sm font-light leading-relaxed">
                              {recipe.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 text-white/50 print:text-gray-500 text-sm print:text-xs">
                            <span className="flex items-center gap-1.5">
                              <Clock size={14} className="text-amber-400/70 print:text-amber-600" />
                              {recipe.prepTime}min
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Utensils size={14} className="text-amber-400/70 print:text-amber-600" />
                              {recipe.yield} {recipe.yieldUnit}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-4 print:pt-2 border-t border-white/10 print:border-gray-200">
                            <p className="font-serif text-3xl print:text-xl text-amber-400 print:text-amber-600 font-bold">
                              {symbol} {calculateRecipePrice(recipe).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Lume Logo */}
          <div className="text-center py-8 border-t border-white/10 print:border-gray-200 print:py-4 print:relative">
            <p className="text-white/30 print:text-gray-400 text-sm font-light no-print">
              Powered by <span className="text-amber-400">Lume</span>
            </p>
            {/* Print-only footer with logo */}
            <div className="hidden print:flex print:justify-end print:items-center print:absolute print:bottom-4 print:right-8">
              <img src={lumeLogo} alt="Lume" className="h-6 opacity-40" />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientMenuViewer;