import React, { useMemo, useRef, useState } from 'react';
import {
  Search, Plus, Trash2, Edit2, X, Upload, Image as ImageIcon,
  Barcode, Package, AlertTriangle, Zap, Grid, List,
} from 'lucide-react';
import { Recipe } from '@/types';
import { CURRENCY_SYMBOLS, CATEGORIES } from '@/constants';
import { loadTaxonomy, addCategory, addSubcategory, addSubSubcategory, Taxonomy } from '@/lib/taxonomy';

interface ProductsProps {
  recipes: Recipe[];
  currency: string;
  onSave: (recipe: Recipe) => void;
  onDelete: (id: string) => void;
}

type DraftProduct = Partial<Recipe>;

const emptyDraft = (): DraftProduct => ({
  id: '',
  name: '',
  description: '',
  category: '',
  subcategory: '',
  subSubcategory: '',
  barcode: '',
  imageUrl: '',
  customPrice: 0,
  totalCost: 0,
  stock: 0,
  minStock: 0,
  isQuickProduct: true,
  ingredients: [],
  packagingCost: 0,
  extraCost: 0,
  desiredMargin: 0,
  yield: 1,
  yieldUnit: 'un',
  prepTime: 0,
  validity: 0,
});

const Products: React.FC<ProductsProps> = ({ recipes, currency, onSave, onDelete }) => {
  const symbol = CURRENCY_SYMBOLS[currency] || '';
  const fileRef = useRef<HTMLInputElement>(null);

  const products = useMemo(
    () => recipes.filter((r) => r.isQuickProduct),
    [recipes]
  );

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [taxonomy, setTaxonomy] = useState<Taxonomy>(() => loadTaxonomy());
  const [draft, setDraft] = useState<DraftProduct | null>(null);

  const filtered = products.filter((p) =>
    [p.name, p.barcode, p.category, p.subcategory, p.subSubcategory]
      .filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const open = (p?: Recipe) => setDraft(p ? { ...p } : emptyDraft());
  const close = () => setDraft(null);

  const handleImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => setDraft((d) => d ? { ...d, imageUrl: String(e.target?.result || '') } : d);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!draft || !draft.name?.trim()) return;
    const price = Number(draft.customPrice) || 0;
    const cost = Number(draft.totalCost) || 0;
    const product: Recipe = {
      id: draft.id || 'prod-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      name: draft.name.trim(),
      description: draft.description || '',
      category: draft.category || 'Geral',
      subcategory: draft.subcategory || undefined,
      subSubcategory: draft.subSubcategory || undefined,
      ingredients: [],
      packagingCost: 0,
      extraCost: 0,
      desiredMargin: price > 0 && cost > 0 ? (price - cost) / price : 0,
      imageUrl: draft.imageUrl || undefined,
      customPrice: price,
      suggestedPrice: price,
      totalCost: cost,
      yield: 1,
      yieldUnit: 'un',
      prepTime: 0,
      validity: 0,
      isQuickProduct: true,
      barcode: draft.barcode || undefined,
      stock: Number(draft.stock) || 0,
      minStock: Number(draft.minStock) || 0,
    };

    // Persist taxonomy
    if (product.category) setTaxonomy((t) => {
      let next = addCategory(t, product.category);
      if (product.subcategory) next = addSubcategory(next, product.category, product.subcategory);
      if (product.subSubcategory && product.subcategory)
        next = addSubSubcategory(next, product.category, product.subcategory, product.subSubcategory);
      return next;
    });

    onSave(product);
    close();
  };

  const handleAddCategory = () => {
    const name = window.prompt('Nova categoria (ex: Bebidas):')?.trim();
    if (!name) return;
    setTaxonomy((t) => addCategory(t, name));
    setDraft((d) => d ? { ...d, category: name, subcategory: '', subSubcategory: '' } : d);
  };
  const handleAddSub = (cat: string) => {
    const name = window.prompt(`Nova subcategoria em "${cat}":`)?.trim();
    if (!name) return;
    setTaxonomy((t) => addSubcategory(t, cat, name));
    setDraft((d) => d ? { ...d, subcategory: name, subSubcategory: '' } : d);
  };
  const handleAddSubSub = (cat: string, sub: string) => {
    const name = window.prompt(`Nova variação em "${cat} › ${sub}":`)?.trim();
    if (!name) return;
    setTaxonomy((t) => addSubSubcategory(t, cat, sub, name));
    setDraft((d) => d ? { ...d, subSubcategory: name } : d);
  };

  const allCategories = Array.from(new Set([...CATEGORIES, ...Object.keys(taxonomy)]));
  const subs = draft?.category ? Object.keys(taxonomy[draft.category] || {}) : [];
  const subSubs = draft?.category && draft?.subcategory
    ? (taxonomy[draft.category]?.[draft.subcategory] || [])
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Zap className="text-primary" /> Produtos de Revenda
          </h2>
          <p className="text-muted-foreground mt-1">
            Itens de venda rápida sem ficha técnica (ex: Coca-Cola, água, snacks).
          </p>
        </div>
        <button
          onClick={() => open()}
          className="bg-primary text-primary-foreground px-5 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
        >
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      {/* Search + view toggle */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Pesquisar por nome ou código de barras..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-border rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        <div className="flex bg-card border border-border rounded-2xl p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-xl ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
          ><Grid size={18} /></button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-xl ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
          ><List size={18} /></button>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="glass rounded-[2rem] p-12 text-center">
          <Package size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Nenhum produto cadastrado</h3>
          <p className="text-muted-foreground mb-4">
            Cadastre bebidas, snacks ou qualquer item de revenda — eles aparecerão direto no POS.
          </p>
          <button onClick={() => open()} className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-semibold">
            Criar primeiro produto
          </button>
        </div>
      )}

      {/* Grid */}
      {viewMode === 'grid' && filtered.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((p) => {
            const lowStock = (p.minStock || 0) > 0 && (p.stock || 0) <= (p.minStock || 0);
            return (
              <div key={p.id} className="glass rounded-2xl overflow-hidden group">
                <div className="aspect-square bg-secondary relative">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Package size={36} />
                    </div>
                  )}
                  {lowStock && (
                    <div className="absolute top-2 left-2 bg-destructive/90 text-destructive-foreground text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <AlertTriangle size={10} /> Estoque baixo
                    </div>
                  )}
                </div>
                <div className="p-3 space-y-1">
                  <p className="font-semibold truncate">{p.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {[p.category, p.subcategory, p.subSubcategory].filter(Boolean).join(' › ')}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-primary font-bold">{symbol} {(p.customPrice || 0).toFixed(2)}</span>
                    <span className="text-xs text-muted-foreground">{p.stock ?? 0} un</span>
                  </div>
                  <div className="flex gap-1 pt-2">
                    <button onClick={() => open(p)} className="flex-1 bg-secondary hover:bg-secondary/80 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1">
                      <Edit2 size={12} /> Editar
                    </button>
                    <button onClick={() => onDelete(p.id)} className="bg-destructive/10 text-destructive hover:bg-destructive/20 px-3 py-2 rounded-lg">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List */}
      {viewMode === 'list' && filtered.length > 0 && (
        <div className="glass rounded-2xl divide-y divide-border">
          {filtered.map((p) => {
            const lowStock = (p.minStock || 0) > 0 && (p.stock || 0) <= (p.minStock || 0);
            return (
              <div key={p.id} className="flex items-center gap-3 p-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                  {p.imageUrl ? <img src={p.imageUrl} className="w-full h-full object-cover" /> : <Package className="w-full h-full p-3 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {[p.category, p.subcategory, p.subSubcategory].filter(Boolean).join(' › ')}
                    {p.barcode ? ` • ${p.barcode}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{symbol} {(p.customPrice || 0).toFixed(2)}</p>
                  <p className={`text-xs ${lowStock ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>
                    {p.stock ?? 0} un
                  </p>
                </div>
                <button onClick={() => open(p)} className="p-2 hover:bg-secondary rounded-lg"><Edit2 size={16} /></button>
                <button onClick={() => onDelete(p.id)} className="p-2 hover:bg-destructive/10 text-destructive rounded-lg"><Trash2 size={16} /></button>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {draft && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-5 flex items-center justify-between rounded-t-3xl">
              <h3 className="text-xl font-bold">{draft.id ? 'Editar Produto' : 'Novo Produto'}</h3>
              <button onClick={close} className="p-2 hover:bg-secondary rounded-lg"><X size={20} /></button>
            </div>

            <div className="p-5 space-y-4">
              {/* Image */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">Imagem</label>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="w-20 h-20 rounded-xl bg-secondary overflow-hidden flex-shrink-0">
                    {draft.imageUrl ? (
                      <img src={draft.imageUrl} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-full h-full p-5 text-muted-foreground" />
                    )}
                  </div>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <Upload size={16} /> {draft.imageUrl ? 'Trocar' : 'Carregar imagem'}
                  </button>
                  {draft.imageUrl && (
                    <button onClick={() => setDraft({ ...draft, imageUrl: '' })} className="text-xs text-destructive">Remover</button>
                  )}
                  <input
                    ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])}
                  />
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase">Nome *</label>
                <input
                  value={draft.name || ''}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Ex: Coca-Cola Lata 330ml"
                  className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Category cascading */}
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Categoria</label>
                  <div className="flex gap-1.5 mt-1.5">
                    <select
                      value={draft.category || ''}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value, subcategory: '', subSubcategory: '' })}
                      className="flex-1 bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="">Selecione...</option>
                      {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={handleAddCategory} title="Nova categoria" className="bg-primary/10 text-primary px-2 rounded-xl">+</button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Subcategoria</label>
                  <div className="flex gap-1.5 mt-1.5">
                    <select
                      value={draft.subcategory || ''}
                      onChange={(e) => setDraft({ ...draft, subcategory: e.target.value, subSubcategory: '' })}
                      disabled={!draft.category}
                      className="flex-1 bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
                    >
                      <option value="">Selecione...</option>
                      {subs.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => draft.category && handleAddSub(draft.category)} disabled={!draft.category} className="bg-primary/10 text-primary px-2 rounded-xl disabled:opacity-50">+</button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Variação</label>
                  <div className="flex gap-1.5 mt-1.5">
                    <select
                      value={draft.subSubcategory || ''}
                      onChange={(e) => setDraft({ ...draft, subSubcategory: e.target.value })}
                      disabled={!draft.subcategory}
                      className="flex-1 bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
                    >
                      <option value="">Selecione...</option>
                      {subSubs.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => draft.category && draft.subcategory && handleAddSubSub(draft.category, draft.subcategory)} disabled={!draft.subcategory} className="bg-primary/10 text-primary px-2 rounded-xl disabled:opacity-50">+</button>
                  </div>
                </div>
              </div>

              {/* Prices */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Preço de venda ({symbol})</label>
                  <input
                    type="number" step="0.01" min="0"
                    value={draft.customPrice ?? 0}
                    onChange={(e) => setDraft({ ...draft, customPrice: Number(e.target.value) })}
                    className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Custo de compra ({symbol})</label>
                  <input
                    type="number" step="0.01" min="0"
                    value={draft.totalCost ?? 0}
                    onChange={(e) => setDraft({ ...draft, totalCost: Number(e.target.value) })}
                    className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  {(Number(draft.customPrice) || 0) > 0 && (Number(draft.totalCost) || 0) > 0 && (
                    <p className="text-[11px] text-emerald-600 mt-1 font-semibold">
                      Margem: {(((Number(draft.customPrice) - Number(draft.totalCost)) / Number(draft.customPrice)) * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
              </div>

              {/* Stock */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Estoque atual (un)</label>
                  <input
                    type="number" min="0"
                    value={draft.stock ?? 0}
                    onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })}
                    className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase">Estoque mínimo</label>
                  <input
                    type="number" min="0"
                    value={draft.minStock ?? 0}
                    onChange={(e) => setDraft({ ...draft, minStock: Number(e.target.value) })}
                    className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              {/* Barcode */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                  <Barcode size={12} /> Código de barras (opcional)
                </label>
                <input
                  value={draft.barcode || ''}
                  onChange={(e) => setDraft({ ...draft, barcode: e.target.value })}
                  placeholder="Ex: 7894900011517"
                  className="mt-1.5 w-full bg-secondary border border-border rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/40 font-mono text-sm"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-card border-t border-border p-4 flex gap-2 rounded-b-3xl">
              <button onClick={close} className="flex-1 bg-secondary hover:bg-secondary/80 py-3 rounded-xl font-semibold">Cancelar</button>
              <button
                onClick={handleSave}
                disabled={!draft.name?.trim()}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-3 rounded-xl font-bold disabled:opacity-50"
              >
                Salvar Produto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
