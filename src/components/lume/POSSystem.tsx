import React from 'react';
import { Search, X, Package, Plus, Zap, Check } from 'lucide-react';
import { Recipe } from '@/types';
import { CURRENCY_SYMBOLS, CATEGORIES } from '@/constants';

interface POSSystemProps {
  recipes: Recipe[];
  currency: string;
  onConfirmSale: (recipeId: string, quantity: number) => void;
}

const POSSystem: React.FC<POSSystemProps> = ({ recipes, currency, onConfirmSale }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<string>('Todos');
  const [soldId, setSoldId] = React.useState<string | null>(null);

  const symbol = CURRENCY_SYMBOLS[currency];
  const categories = ['Todos', ...Array.from(new Set(recipes.map(r => r.category)))];

  const filteredRecipes = recipes.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'Todos' || r.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSale = (recipe: Recipe) => {
    onConfirmSale(recipe.id, 1);
    setSoldId(recipe.id);
    setTimeout(() => setSoldId(null), 1200);
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold">Ponto de Venda</h2>
        <p className="text-muted-foreground mt-1">Toque no produto para registrar a venda.</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input 
          type="text"
          placeholder="Pesquisar produto..."
          className="w-full bg-card border border-border rounded-2xl pl-11 pr-4 py-3.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat 
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="glass rounded-[2rem] p-12 text-center">
          <Package size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Nenhum produto encontrado</h3>
          <p className="text-muted-foreground">Crie fichas técnicas para começar a vender.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filteredRecipes.map(recipe => {
            const price = recipe.customPrice || recipe.suggestedPrice || 0;
            const isSold = soldId === recipe.id;
            
            return (
              <button
                key={recipe.id}
                onClick={() => handleSale(recipe)}
                className={`group relative glass rounded-2xl overflow-hidden text-left transition-all active:scale-[0.95] hover:shadow-lg ${
                  isSold ? 'ring-2 ring-primary shadow-md shadow-primary/10' : ''
                }`}
              >
                {/* Image */}
                <div className="aspect-square bg-secondary overflow-hidden">
                  {recipe.imageUrl ? (
                    <img 
                      src={recipe.imageUrl} 
                      alt={recipe.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Package size={32} />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{recipe.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-primary font-bold">{symbol} {price.toFixed(2)}</span>
                    <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full text-muted-foreground">{recipe.category}</span>
                  </div>
                </div>

                {/* Sold feedback */}
                {isSold && (
                  <div className="absolute inset-0 bg-primary/20 flex items-center justify-center animate-fade-in">
                    <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg">
                      <Check size={24} />
                    </div>
                  </div>
                )}

                {/* Hover overlay */}
                {!isSold && (
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="w-10 h-10 bg-primary/90 text-primary-foreground rounded-full flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
                      <Zap size={20} fill="currentColor" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default POSSystem;
