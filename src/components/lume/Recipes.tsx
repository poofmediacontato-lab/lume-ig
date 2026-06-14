import React, { useRef, useState } from 'react';
import {
  Search,
  Grid,
  List,
  Plus,
  Trash2,
  Edit2,
  X,
  Clock,
  Calendar,
  Utensils,
  FileDown,
  Star,
  Upload,
  Image,
  Sparkles } from
'lucide-react';
import AIRecipeGenerator from './AIRecipeGenerator';
import { motion } from 'framer-motion';
import { Recipe, Ingredient, RecipeIngredient, Unit } from '@/types';
import { CURRENCY_SYMBOLS, CATEGORIES } from '@/constants';
import { loadTaxonomy, addCategory, addSubcategory, addSubSubcategory, Taxonomy } from '@/lib/taxonomy';

interface RecipesProps {
  recipes: Recipe[];
  ingredients: Ingredient[];
  currency: string;
  onSave: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
}

const Recipes: React.FC<RecipesProps> = ({ recipes, ingredients, currency, onSave, onDelete }) => {
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [modalState, setModalState] = React.useState<{isOpen: boolean;recipe: Partial<Recipe> | null;}>({
    isOpen: false,
    recipe: null
  });
  const [searchTerm, setSearchTerm] = React.useState('');
  const [aiGeneratorOpen, setAiGeneratorOpen] = useState(false);
  const [taxonomy, setTaxonomy] = useState<Taxonomy>(() => loadTaxonomy());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddCategory = () => {
    const name = window.prompt('Nome da nova categoria (ex: Bebidas):')?.trim();
    if (!name) return;
    setTaxonomy((t) => {
      const next = addCategory(t, name);
      return next;
    });
    setModalState((m) => m.recipe ? { ...m, recipe: { ...m.recipe, category: name, subcategory: undefined, subSubcategory: undefined } } : m);
  };

  const handleAddSubcategory = (category: string) => {
    const name = window.prompt(`Nova subcategoria em "${category}" (ex: Refrigerante):`)?.trim();
    if (!name) return;
    setTaxonomy((t) => addSubcategory(t, category, name));
    setModalState((m) => m.recipe ? { ...m, recipe: { ...m.recipe, subcategory: name, subSubcategory: undefined } } : m);
  };

  const handleAddSubSubcategory = (category: string, sub: string) => {
    const name = window.prompt(`Novo item em "${category} › ${sub}" (ex: Coca-Cola):`)?.trim();
    if (!name) return;
    setTaxonomy((t) => addSubSubcategory(t, category, sub, name));
    setModalState((m) => m.recipe ? { ...m, recipe: { ...m.recipe, subSubcategory: name } } : m);
  };

  const symbol = CURRENCY_SYMBOLS[currency];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && modalState.recipe) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setModalState({
          ...modalState,
          recipe: { ...modalState.recipe, imageUrl: reader.result as string }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    if (modalState.recipe) {
      setModalState({
        ...modalState,
        recipe: { ...modalState.recipe, imageUrl: undefined }
      });
    }
  };

  const filteredRecipes = recipes.filter((r) =>
  r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateRecipeCosts = (recipe: Partial<Recipe>) => {
    let ingCost = 0;
    recipe.ingredients?.forEach((ri) => {
      const ing = ingredients.find((i) => i.id === ri.ingredientId);
      if (ing) {
        ingCost += Number(ing.costPerUnit) * Number(ri.quantity);
      }
    });

    const packagingCost = Number(recipe.packagingCost) || 0;
    const extraCost = Number(recipe.extraCost) || 0;
    const totalCost = ingCost + packagingCost + extraCost;

    const yieldCount = Number(recipe.yield) || 1;
    const costPerUnit = totalCost / yieldCount;

    const margin = Number(recipe.desiredMargin) || 0.5;
    const suggestedPrice = totalCost / (1 - margin);
    const suggestedPricePerUnit = suggestedPrice / yieldCount;

    return {
      totalCost,
      ingCost,
      costPerUnit,
      suggestedPrice,
      suggestedPricePerUnit,
      margin,
      customPricePerUnit: recipe.customPrice ? Number(recipe.customPrice) : undefined,
      sellingPrice: recipe.customPrice ? Number(recipe.customPrice) : suggestedPricePerUnit
    };
  };

  const openModal = (recipe: Partial<Recipe> | null = null) => {
    setModalState({
      isOpen: true,
      recipe: recipe ? { ...recipe } : {
        name: '',
        description: '',
        category: 'Geral',
        ingredients: [],
        packagingCost: 0,
        extraCost: 0,
        desiredMargin: 0.5,
        yield: 1,
        yieldUnit: 'Unidades',
        prepTime: 30,
        validity: 3
      }
    });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, recipe: null });
  };

  const handleSave = () => {
    const r = modalState.recipe;
    if (r && r.name) {
      const { totalCost, suggestedPrice, margin } = calculateRecipeCosts(r);
      const yieldCount = Number(r.yield) || 1;
      // Register any new taxonomy entries the user typed manually
      if (r.category) {
        let t = taxonomy;
        t = addCategory(t, r.category);
        if (r.subcategory) t = addSubcategory(t, r.category, r.subcategory);
        if (r.subcategory && r.subSubcategory) t = addSubSubcategory(t, r.category, r.subcategory, r.subSubcategory);
        if (t !== taxonomy) setTaxonomy(t);
      }
      onSave({
        ...r,
        id: r.id || 'rec-' + Date.now(),
        totalCost: Number(totalCost) / yieldCount,
        suggestedPrice: Number(suggestedPrice) / yieldCount,
        customPrice: r.customPrice ? Number(r.customPrice) : undefined,
        desiredMargin: Number(margin),
        ingredients: r.ingredients || [],
        yield: Number(r.yield) || 1,
        yieldUnit: r.yieldUnit || 'Unidades',
        prepTime: Number(r.prepTime) || 30,
        validity: Number(r.validity) || 3
      } as Recipe);
      closeModal();
    }
  };

  const addIngredientToRecipe = () => {
    if (!modalState.recipe) return;
    setModalState({
      ...modalState,
      recipe: {
        ...modalState.recipe,
        ingredients: [...(modalState.recipe.ingredients || []), { ingredientId: '', quantity: 0 }]
      }
    });
  };

  const updateRecipeIngredient = (index: number, field: keyof RecipeIngredient, value: string | number) => {
    if (!modalState.recipe?.ingredients) return;
    const updated = [...modalState.recipe.ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setModalState({
      ...modalState,
      recipe: { ...modalState.recipe, ingredients: updated }
    });
  };

  const removeRecipeIngredient = (index: number) => {
    if (!modalState.recipe?.ingredients) return;
    const updated = modalState.recipe.ingredients.filter((_, i) => i !== index);
    setModalState({
      ...modalState,
      recipe: { ...modalState.recipe, ingredients: updated }
    });
  };

  const handleAIRecipeGenerated = (recipe: Partial<Recipe>) => {
    openModal(recipe);
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Fichas Técnicas</h2>
          <p className="text-muted-foreground mt-1">Gerencie suas receitas e precificação.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setAiGeneratorOpen(true)}
            className="bg-secondary hover:bg-secondary/80 border border-primary/30 text-foreground font-bold px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95">
            
            <Sparkles size={18} className="text-primary" />
            Criar com IA
          </button>
          <button
            onClick={() => openModal()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 active:scale-95">
            
            <Plus size={20} />
            Nova Ficha
          </button>
        </div>
      </div>

      {/* Search and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Buscar fichas técnicas..."
            className="w-full bg-secondary border border-border rounded-2xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} />
          
        </div>
        <div className="flex gap-2 bg-secondary rounded-2xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-card text-primary' : 'text-muted-foreground'}`}>
            
            <Grid size={20} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-card text-primary' : 'text-muted-foreground'}`}>
            
            <List size={20} />
          </button>
        </div>
      </div>

      {/* Recipes Grid/List */}
      {filteredRecipes.length === 0 ?
      <div className="glass rounded-[2rem] p-12 text-center">
          <Utensils size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Nenhuma ficha técnica</h3>
          <p className="text-muted-foreground mb-6">Crie sua primeira ficha técnica para começar a calcular custos e preços.</p>
          <button
          onClick={() => openModal()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl">
          
            <Plus size={18} className="inline mr-2" />
            Criar Ficha
          </button>
        </div> :

      <div className={viewMode === 'grid' ?
      "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" :
      "space-y-4"
      }>
          {filteredRecipes.map((recipe) => {
          const costs = calculateRecipeCosts(recipe);
          return viewMode === 'grid' ?
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`glass rounded-[2rem] overflow-hidden group transition-all ${
            recipe.isPinned ?
            'ring-2 ring-primary/50 shadow-lg shadow-primary/10' :
            'hover:border-primary/50'}`
            }>
            
                {recipe.imageUrl &&
            <div className="h-48 overflow-hidden relative">
                    <img
                src={recipe.imageUrl}
                alt={recipe.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              
                    {recipe.isPinned &&
              <div className="absolute top-3 right-3 bg-primary text-primary-foreground p-2 rounded-full shadow-lg">
                        <Star size={16} fill="currentColor" />
                      </div>
              }
                  </div>
            }
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">
                        {[recipe.category, recipe.subcategory, recipe.subSubcategory].filter(Boolean).join(' › ')}
                      </span>
                      <h3 className="text-xl font-bold mt-1">{recipe.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{recipe.description}</p>
                    </div>
                    <button
                  onClick={() => onSave({ ...recipe, isPinned: !recipe.isPinned })}
                  className={`p-2.5 rounded-xl transition-all shrink-0 ${
                  recipe.isPinned ?
                  'bg-primary text-primary-foreground shadow-lg shadow-primary/30' :
                  'bg-secondary hover:bg-primary/20 text-muted-foreground hover:text-primary'}`
                  }
                  title={recipe.isPinned ? 'Remover do Cardápio' : 'Fixar no Cardápio'}>
                  
                      <Star size={18} fill={recipe.isPinned ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock size={14} /> {recipe.prepTime}min</span>
                    <span className="flex items-center gap-1"><Calendar size={14} /> {recipe.validity} dias</span>
                    <span className="flex items-center gap-1"><Utensils size={14} /> {recipe.yield} {recipe.yieldUnit}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
                    <div>
                      <p className="text-xs text-muted-foreground">Custo</p>
                      <p className="font-bold text-lg">{symbol} {costs.costPerUnit.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Sugestão</p>
                      <p className={`font-bold text-lg ${costs.customPricePerUnit ? 'text-muted-foreground line-through text-base' : 'text-primary'}`}>{symbol} {costs.suggestedPricePerUnit.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Preço Final</p>
                      <p className="font-bold text-lg text-primary">{symbol} {costs.sellingPrice.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                  onClick={() => openModal(recipe)}
                  className="flex-1 bg-secondary hover:bg-secondary/80 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all">
                  
                      <Edit2 size={16} /> Editar
                    </button>
                    <button
                  onClick={() => onDelete(recipe.id)}
                  className="p-3 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-xl transition-all">
                  
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.div> :

          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`glass rounded-2xl p-4 flex items-center gap-4 transition-all ${
            recipe.isPinned ?
            'ring-2 ring-primary/50 shadow-lg shadow-primary/10' :
            'hover:border-primary/50'}`
            }>
            
                {recipe.imageUrl &&
            <div className="relative">
                    <img src={recipe.imageUrl} alt={recipe.name} className="w-16 h-16 rounded-xl object-cover" />
                    {recipe.isPinned &&
              <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground p-1 rounded-full">
                        <Star size={10} fill="currentColor" />
                      </div>
              }
                  </div>
            }
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-primary uppercase">
                    {[recipe.category, recipe.subcategory, recipe.subSubcategory].filter(Boolean).join(' › ')}
                  </span>
                  <h3 className="font-bold truncate">{recipe.name}</h3>
                </div>
                <button
              onClick={() => onSave({ ...recipe, isPinned: !recipe.isPinned })}
              className={`p-2 rounded-lg transition-all ${
              recipe.isPinned ?
              'bg-primary text-primary-foreground' :
              'bg-secondary hover:bg-primary/20 text-muted-foreground'}`
              }>
              
                  <Star size={16} fill={recipe.isPinned ? 'currentColor' : 'none'} />
                </button>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">Custo</p>
                  <p className="font-bold">{symbol} {costs.costPerUnit.toFixed(2)}</p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">Preço</p>
                  <p className="font-bold text-primary">{symbol} {costs.sellingPrice.toFixed(2)}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openModal(recipe)} className="p-2 bg-secondary rounded-lg hover:bg-secondary/80">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => onDelete(recipe.id)} className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20">
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>;

        })}
        </div>
      }

      {/* Modal */}
      {modalState.isOpen && modalState.recipe &&
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-card border border-border rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 animate-fade-in">
            <button onClick={closeModal} className="absolute top-4 right-4 p-2 hover:bg-secondary rounded-full">
              <X size={20} />
            </button>

            <h3 className="text-2xl font-bold mb-6">
              {modalState.recipe.id ? 'Editar Ficha Técnica' : 'Nova Ficha Técnica'}
            </h3>

            <div className="space-y-6">
              {/* Image Upload */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-muted-foreground uppercase">Imagem do Produto</label>
                <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden" />
              
                {modalState.recipe.imageUrl ?
              <div className="relative rounded-2xl overflow-hidden group">
                    <img
                  src={modalState.recipe.imageUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover" />
                
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors">
                    
                        <Upload size={20} className="text-white" />
                      </button>
                      <button
                    type="button"
                    onClick={removeImage}
                    className="p-3 bg-destructive/80 hover:bg-destructive rounded-full transition-colors">
                    
                        <Trash2 size={20} className="text-white" />
                      </button>
                    </div>
                  </div> :

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-40 border-2 border-dashed border-border hover:border-primary/50 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors bg-secondary/50 hover:bg-secondary">
                
                    <div className="p-4 rounded-full bg-primary/10">
                      <Image size={24} className="text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-sm">Clique para adicionar imagem</p>
                      <p className="text-xs text-muted-foreground">JPG, PNG ou WEBP</p>
                    </div>
                  </button>
              }
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Nome da Receita</label>
                  <input
                  type="text"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Ex: Bolo de Chocolate Premium"
                  value={modalState.recipe.name || ''}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, name: e.target.value } })} />
                
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Descrição</label>
                  <textarea
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50 resize-none h-24"
                  placeholder="Descrição do produto..."
                  value={modalState.recipe.description || ''}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, description: e.target.value } })} />
                
                </div>

                {(() => {
                  const cat = modalState.recipe.category || 'Geral';
                  const sub = modalState.recipe.subcategory || '';
                  const categories = Object.keys(taxonomy);
                  const subs = Object.keys(taxonomy[cat] || {});
                  const items = (taxonomy[cat]?.[sub]) || [];
                  return (
                    <>
                      <div className="space-y-1 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Categoria</label>
                          <button type="button" onClick={handleAddCategory} className="text-primary text-xs font-bold flex items-center gap-1 hover:underline">
                            <Plus size={12} /> Nova categoria
                          </button>
                        </div>
                        <select
                          className="w-full bg-secondary border border-border rounded-xl p-4 outline-none"
                          value={cat}
                          onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, category: e.target.value, subcategory: undefined, subSubcategory: undefined } })}>
                          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Subcategoria</label>
                          <button type="button" onClick={() => handleAddSubcategory(cat)} className="text-primary text-xs font-bold flex items-center gap-1 hover:underline">
                            <Plus size={12} /> Nova
                          </button>
                        </div>
                        <select
                          className="w-full bg-secondary border border-border rounded-xl p-4 outline-none"
                          value={sub}
                          onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, subcategory: e.target.value || undefined, subSubcategory: undefined } })}>
                          <option value="">— Nenhuma —</option>
                          {subs.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-muted-foreground uppercase">Item / Variação</label>
                          <button type="button" onClick={() => sub && handleAddSubSubcategory(cat, sub)} disabled={!sub} className="text-primary text-xs font-bold flex items-center gap-1 hover:underline disabled:opacity-40 disabled:cursor-not-allowed">
                            <Plus size={12} /> Novo
                          </button>
                        </div>
                        <select
                          className="w-full bg-secondary border border-border rounded-xl p-4 outline-none disabled:opacity-50"
                          disabled={!sub}
                          value={modalState.recipe.subSubcategory || ''}
                          onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, subSubcategory: e.target.value || undefined } })}>
                          <option value="">— Nenhum —</option>
                          {items.map((i) => <option key={i} value={i}>{i}</option>)}
                        </select>
                      </div>
                    </>
                  );
                })()}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Margem Desejada (%)</label>
                  <input
                  type="number"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="50"
                  value={Number(modalState.recipe.desiredMargin) * 100 || 50}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, desiredMargin: Number(e.target.value) / 100 } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Rendimento</label>
                  <input
                  type="number"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="1"
                  value={modalState.recipe.yield || 1}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, yield: Number(e.target.value) } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Unidade de Rendimento</label>
                  <input
                  type="text"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Unidades"
                  value={modalState.recipe.yieldUnit || ''}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, yieldUnit: e.target.value } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Tempo de Preparo (min)</label>
                  <input
                  type="number"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="30"
                  value={modalState.recipe.prepTime || 30}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, prepTime: Number(e.target.value) } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Validade (dias)</label>
                  <input
                  type="number"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="3"
                  value={modalState.recipe.validity || 3}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, validity: Number(e.target.value) } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Custo Embalagem ({symbol})</label>
                  <input
                  type="number"
                  step="0.01"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="0.00"
                  value={modalState.recipe.packagingCost || 0}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, packagingCost: Number(e.target.value) } })} />
                
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Custos Extras ({symbol})</label>
                  <input
                  type="number"
                  step="0.01"
                  className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="0.00"
                  value={modalState.recipe.extraCost || 0}
                  onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, extraCost: Number(e.target.value) } })} />
                
                </div>
              </div>

              {/* Ingredients */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-muted-foreground uppercase">Ingredientes</label>
                  <button
                  onClick={addIngredientToRecipe}
                  className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                  
                    <Plus size={16} /> Adicionar
                  </button>
                </div>
                
                {modalState.recipe.ingredients?.map((ri, idx) => {
                const selectedIng = ingredients.find((i) => i.id === ri.ingredientId);
                const isMetric = selectedIng && (selectedIng.unit === 'kg' || selectedIng.unit === 'l');
                const displayUnit = selectedIng ?
                isMetric ? selectedIng.unit === 'kg' ? 'g' : 'ml' : selectedIng.unit :
                '';
                return (
                  <div key={idx} className="flex gap-3 items-center">
                      <select
                      className="flex-1 bg-secondary border border-border rounded-xl p-3 outline-none"
                      value={ri.ingredientId}
                      onChange={(e) => updateRecipeIngredient(idx, 'ingredientId', e.target.value)}>
                      
                        <option value="">Selecione...</option>
                        {ingredients.map((ing) =>
                      <option key={ing.id} value={ing.id}>{ing.name}</option>
                      )}
                      </select>
                      <div className="flex items-center gap-1">
                        <input
                        type="number"
                        className="w-24 bg-secondary border border-border rounded-xl p-3 outline-none"
                        placeholder="Qtd"
                        value={ri.quantity || ''}
                        onChange={(e) => updateRecipeIngredient(idx, 'quantity', Number(e.target.value))} />
                      
                        {displayUnit &&
                      <span className="text-xs text-muted-foreground font-medium min-w-[24px]">{displayUnit}</span>
                      }
                      </div>
                      <button
                      onClick={() => removeRecipeIngredient(idx)}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-lg">
                      
                        <X size={18} />
                      </button>
                    </div>);

              })}

                {(!modalState.recipe.ingredients || modalState.recipe.ingredients.length === 0) &&
              <p className="text-sm text-muted-foreground text-center py-4 bg-secondary/50 rounded-xl">
                    Nenhum ingrediente adicionado
                  </p>
              }
              </div>

              {/* Custom Price */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase">Preço de Venda Personalizado ({symbol})</label>
                <input
                type="number"
                step="0.01"
                className="w-full bg-secondary border border-border rounded-xl p-4 outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="Deixe vazio para usar o preço sugerido"
                value={modalState.recipe.customPrice || ''}
                onChange={(e) => setModalState({ ...modalState, recipe: { ...modalState.recipe, customPrice: e.target.value ? Number(e.target.value) : undefined } })} />
              
                <p className="text-xs text-muted-foreground">Se definido, este preço será usado ao invés do preço sugerido pela margem.</p>
              </div>

              {/* Preview */}
              {modalState.recipe.ingredients && modalState.recipe.ingredients.length > 0 &&
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4">
                  <p className="text-xs font-bold text-primary uppercase mb-3">Prévia de Custos</p>
                  {(() => {
                const costs = calculateRecipeCosts(modalState.recipe);
                const profitMargin = costs.sellingPrice > 0 ?
                (costs.sellingPrice - costs.costPerUnit) / costs.sellingPrice * 100 :
                0;
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Custo Total</p>
                          <p className="text-xl font-bold">{symbol} {costs.totalCost.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Preço Sugerido</p>
                          <p className={`text-xl font-bold ${costs.customPricePerUnit ? 'text-muted-foreground line-through text-base' : 'text-primary'}`}>{symbol} {costs.suggestedPricePerUnit.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Preço Final</p>
                          <p className="text-xl font-bold text-primary">{symbol} {costs.sellingPrice.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Margem: {profitMargin.toFixed(1)}%</p>
                        </div>
                      </div>);
              })()}
                </div>
            }

              {/* Actions */}
              <div className="flex gap-4 pt-4">
                <button
                onClick={closeModal}
                className="flex-1 py-4 text-muted-foreground font-bold hover:text-foreground transition-colors">
                
                  Cancelar
                </button>
                <button
                onClick={handleSave}
                className="flex-1 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-95">
                
                  Salvar Ficha
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      {/* AI Recipe Generator Modal */}
      <AIRecipeGenerator
        isOpen={aiGeneratorOpen}
        onClose={() => setAiGeneratorOpen(false)}
        onRecipeGenerated={handleAIRecipeGenerated}
        ingredients={ingredients} />
      
    </div>);

};

export default Recipes;