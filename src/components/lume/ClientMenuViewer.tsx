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
  const pinned = recipes.filter(r => r.isPinned);
  // Fallback: if nothing pinned, show all recipes so the menu is usable
  const pinnedRecipes = pinned.length > 0 ? pinned : recipes;

  const groupedByCategory = pinnedRecipes.reduce((acc, recipe) => {
    const category = recipe.category || 'Outros';
    if (!acc[category]) acc[category] = [];
    acc[category].push(recipe);
    return acc;
  }, {} as Record<string, Recipe[]>);

  const calculateRecipePrice = (recipe: Recipe) => {
    if (recipe.customPrice && recipe.customPrice > 0) return recipe.customPrice;
    let ingCost = 0;
    recipe.ingredients?.forEach(ri => {
      const ing = ingredients.find(i => i.id === ri.ingredientId);
      if (ing) ingCost += Number(ing.costPerUnit) * Number(ri.quantity);
    });
    const totalCost = ingCost + (Number(recipe.packagingCost) || 0) + (Number(recipe.extraCost) || 0);
    const yieldCount = Number(recipe.yield) || 1;
    const margin = Number(recipe.desiredMargin) || 0.5;
    return (totalCost / (1 - margin)) / yieldCount;
  };

  const handleExportPDF = () => window.print();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] overflow-y-auto print:static print:overflow-visible bg-[#0a0a0a] print:bg-white"
        data-print-content
      >
        {/* Backdrop click-catcher (transparent) */}
        <div className="absolute inset-0 no-print" onClick={onClose} />

        {/* Floating action buttons (screen only) */}
        <div className="fixed top-6 right-6 z-30 flex items-center gap-2 no-print">
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black rounded-full font-medium transition-all shadow-lg shadow-amber-500/20"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Exportar PDF</span>
          </button>
          <button
            onClick={onClose}
            className="p-2.5 bg-white/10 hover:bg-white/20 backdrop-blur rounded-full transition-all"
          >
            <X size={20} className="text-white" />
          </button>
        </div>

        {/* Content */}
        <motion.div
          ref={printRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="relative min-h-screen print:min-h-0 print:bg-white"
          data-print-content
        >
          {/* HEADER — centered, editorial */}
          <header data-print className="pt-16 pb-12 px-6 print:pt-4 print:pb-6 text-center max-w-3xl mx-auto">
            <div className="flex justify-center mb-6 print:mb-3">
              <img
                src={config.logoUrl || lumeLogo}
                alt={config.name || 'Logo'}
                crossOrigin="anonymous"
                className="h-20 md:h-24 print:h-16 w-auto object-contain"
                style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' } as React.CSSProperties}
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = lumeLogo; }}
              />
            </div>

            <div className="flex items-center justify-center gap-3 mb-4 print:mb-2">
              <span className="h-px w-12 bg-amber-400/60 print:bg-amber-600" />
              <span className="text-amber-400 print:text-amber-700 text-[10px] print:text-xs tracking-[0.4em] uppercase font-medium">
                Catálogo
              </span>
              <span className="h-px w-12 bg-amber-400/60 print:bg-amber-600" />
            </div>

            <h1 className="font-serif text-5xl md:text-6xl print:text-3xl font-bold text-white print:text-black tracking-tight leading-none">
              {config.name || 'Cardápio'}
            </h1>

            {config.address && (
              <p className="text-white/40 print:text-gray-700 text-xs tracking-[0.2em] uppercase mt-5 print:mt-3 font-normal">
                {config.address}
              </p>
            )}
          </header>

          {/* MENU CONTENT */}
          <main className="px-6 pb-20 max-w-5xl mx-auto print:px-10 print:pb-6">
            {pinnedRecipes.length === 0 ? (
              <div className="text-center py-20 no-print">
                <Sparkles size={48} className="mx-auto text-amber-400/50 mb-4" />
                <h3 className="text-xl font-serif text-white mb-2">Nenhum prato selecionado</h3>
                <p className="text-white/50">Fixe pratos no cardápio para exibi-los aqui.</p>
              </div>
            ) : (
              <div className="space-y-16 print:space-y-8">
                {Object.entries(groupedByCategory).map(([category, categoryRecipes]) => (
                  <section key={category} className="print:break-inside-auto">
                    {/* Category divider */}
                    <div className="flex items-center gap-4 mb-10 print:mb-5">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent print:via-amber-600/40" />
                      <h2 className="font-serif text-xl print:text-lg text-amber-400 print:text-amber-700 tracking-[0.25em] uppercase font-light">
                        {category}
                      </h2>
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-400/30 to-transparent print:via-amber-600/40" />
                    </div>

                    {/* Items */}
                    <div className="space-y-10 print:space-y-5">
                      {categoryRecipes.map((recipe, idx) => (
                        <motion.article
                          key={recipe.id}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.06 }}
                          className="grid md:grid-cols-[200px_1fr] print:grid-cols-[140px_1fr] gap-6 print:gap-4 items-start print:break-inside-avoid"
                        >
                          {/* Photo */}
                          {recipe.imageUrl ? (
                            <div className="relative aspect-square w-full overflow-hidden rounded-2xl print:rounded-md ring-1 ring-white/10 print:ring-gray-200">
                              <img
                                src={recipe.imageUrl}
                                alt={recipe.name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 print:hover:scale-100"
                              />
                            </div>
                          ) : (
                            <div className="hidden md:block print:hidden" />
                          )}

                          {/* Description */}
                          <div className="space-y-3 print:space-y-1.5">
                            {/* Name + dotted leader + price */}
                            <div className="flex items-baseline gap-3">
                              <h3 className="font-serif text-2xl print:text-base text-white print:text-gray-900 font-semibold leading-tight">
                                {recipe.name}
                              </h3>
                              <span className="flex-1 border-b border-dotted border-white/20 print:border-gray-400 translate-y-[-4px]" />
                              <span className="font-serif text-2xl print:text-base text-amber-400 print:text-amber-700 font-semibold whitespace-nowrap">
                                {symbol} {calculateRecipePrice(recipe).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>

                            {/* Pitch / description */}
                            {recipe.marketingPitch ? (
                              <p className="text-white/65 print:text-gray-700 text-base print:text-[11px] font-light leading-relaxed italic">
                                {recipe.marketingPitch}
                              </p>
                            ) : recipe.description ? (
                              <p className="text-white/65 print:text-gray-700 text-base print:text-[11px] font-light leading-relaxed">
                                {recipe.description}
                              </p>
                            ) : null}

                            {/* Meta */}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-white/40 print:text-gray-500 text-xs print:text-[10px] pt-1 uppercase tracking-wider">
                              <span className="flex items-center gap-1.5">
                                <Clock size={12} className="text-amber-400/70 print:text-amber-700" />
                                {recipe.prepTime} min
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Utensils size={12} className="text-amber-400/70 print:text-amber-700" />
                                {recipe.yield} {recipe.yieldUnit}
                              </span>
                            </div>
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </main>

          {/* FOOTER */}
          <footer className="text-center py-10 px-6 border-t border-white/5 print:border-gray-200 print:py-4 print:relative">
            {config.whatsapp && (
              <p className="text-white/40 print:text-gray-600 text-xs tracking-[0.2em] uppercase font-light mb-2 print:mb-1">
                Reservas · {config.whatsapp}
              </p>
            )}
            <p className="text-white/25 print:text-gray-400 text-xs font-light no-print">
              Powered by <span className="text-amber-400">Lume</span>
            </p>
            <div className="hidden print:flex print:justify-end print:items-center print:absolute print:bottom-3 print:right-8">
              <img src={lumeLogo} alt="Lume" className="h-5 opacity-40" />
            </div>
          </footer>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ClientMenuViewer;
