import React from 'react';
import { 
  ShoppingCart, Plus, Minus, Trash2, Search, X, 
  Receipt, Zap, Package, ChevronRight, Tag, Printer, FileText,
  Banknote, CreditCard
} from 'lucide-react';
import { Recipe } from '@/types';
import { CURRENCY_SYMBOLS, CATEGORIES } from '@/constants';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { CheckCircle2 } from 'lucide-react';
import { printInvoice, downloadInvoicePDF, generateInvoiceNumber, type InvoiceData } from '@/lib/invoice';

interface CartItem {
  recipeId: string;
  name: string;
  price: number;
  cost: number;
  quantity: number;
  imageUrl?: string;
}

interface POSSystemProps {
  recipes: Recipe[];
  currency: string;
  businessName?: string;
  businessAddress?: string;
  businessNIF?: string;
  businessLogoUrl?: string;
  onConfirmSale: (recipeId: string, quantity: number, extras?: { clientNIF?: string; paymentMethod?: string; invoiceNumber?: string }) => void;
}

const POSSystem: React.FC<POSSystemProps> = ({ recipes, currency, businessName, businessAddress, businessNIF, businessLogoUrl, onConfirmSale }) => {
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<string>('Todos');
  const [showCheckout, setShowCheckout] = React.useState(false);
  const [showInvoiceActions, setShowInvoiceActions] = React.useState(false);
  const [lastInvoiceData, setLastInvoiceData] = React.useState<InvoiceData | null>(null);
  const [clientNIF, setClientNIF] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState<'cash' | 'card' | 'transfer'>('cash');

  const symbol = CURRENCY_SYMBOLS[currency];

  const categories = ['Todos', ...Array.from(new Set(recipes.map(r => r.category)))];

  const filteredRecipes = recipes.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'Todos' || r.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (recipe: Recipe) => {
    const price = recipe.customPrice || recipe.suggestedPrice || 0;
    const cost = recipe.totalCost || 0;
    
    setCart(prev => {
      const existing = prev.find(item => item.recipeId === recipe.id);
      if (existing) {
        return prev.map(item => 
          item.recipeId === recipe.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        recipeId: recipe.id,
        name: recipe.name,
        price,
        cost,
        quantity: 1,
        imageUrl: recipe.imageUrl,
      }];
    });
  };

  const updateQuantity = (recipeId: string, delta: number) => {
    setCart(prev => prev
      .map(item => item.recipeId === recipeId 
        ? { ...item, quantity: Math.max(0, item.quantity + delta) } 
        : item
      )
      .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = (recipeId: string) => {
    setCart(prev => prev.filter(item => item.recipeId !== recipeId));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCost = cart.reduce((sum, item) => sum + item.cost * item.quantity, 0);
  const cartProfit = cartTotal - cartCost;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    const now = new Date();
    const invoiceNumber = generateInvoiceNumber();
    const trimmedNIF = clientNIF.trim() || undefined;
    const invoiceData: InvoiceData = {
      businessName: businessName || 'Lume',
      businessAddress: businessAddress || undefined,
      businessNIF: businessNIF || undefined,
      businessLogoUrl: businessLogoUrl || undefined,
      clientNIF: trimmedNIF,
      invoiceNumber,
      date: now.toLocaleDateString('pt-AO'),
      time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
      items: cart.map(item => {
        const recipe = recipes.find(r => r.id === item.recipeId);
        return {
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          totalPrice: item.price * item.quantity,
          vatRate: recipe?.vatRate,
        };
      }),
      subtotal: cartTotal,
      total: cartTotal,
      currency,
      symbol,
      paymentMethod,
    };

    cart.forEach(item => {
      onConfirmSale(item.recipeId, item.quantity, { clientNIF: trimmedNIF, invoiceNumber, paymentMethod });
    });
    setCart([]);
    setClientNIF('');
    setShowCheckout(false);

    setLastInvoiceData(invoiceData);
    setShowInvoiceActions(true);
  };

  return (
    <div className="space-y-5 pb-10 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-primary">Atendimento de balcão</p>
          <h2 className="font-display text-[28px] font-bold leading-tight text-foreground md:text-[32px]">Ponto de Venda</h2>
          <p className="mt-1 text-sm font-medium leading-relaxed text-muted-foreground">Registe produtos e finalize a venda com rapidez.</p>
        </div>
        {cart.length > 0 && (
          <button 
            onClick={() => setShowCheckout(true)}
            className="lg:hidden relative bg-primary text-primary-foreground px-5 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <ShoppingCart size={20} />
            <span>{symbol} {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="absolute -top-2 -right-2 w-6 h-6 bg-accent text-accent-foreground text-xs rounded-full flex items-center justify-center font-bold">
              {cartItemCount}
            </span>
          </button>
        )}
      </div>

      <div className="flex gap-6">
        {/* Left: Product Grid */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Pesquisar produto..."
              className="w-full bg-card border border-border rounded-xl pl-11 pr-4 py-3.5 text-[15px] font-medium outline-none placeholder:font-normal focus:ring-2 focus:ring-primary/50 transition-all"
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
                className={`px-4 py-2 rounded-lg text-[13px] font-bold whitespace-nowrap transition-all ${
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
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredRecipes.map(recipe => {
                const price = recipe.customPrice || recipe.suggestedPrice || 0;
                const cartItem = cart.find(item => item.recipeId === recipe.id);
                
                return (
                  <button
                    key={recipe.id}
                    onClick={() => addToCart(recipe)}
                    className={`group relative glass rounded-xl overflow-hidden text-left transition-all active:scale-[0.98] hover:shadow-lg ${
                      cartItem ? 'ring-2 ring-primary shadow-md shadow-primary/10' : ''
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
                    <div className="flex min-h-[76px] flex-col p-3">
                      <p className="line-clamp-2 text-[14px] font-bold leading-[1.3] text-foreground">{recipe.name}</p>
                      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                        <span className="text-[15px] font-extrabold tabular-nums text-primary">{symbol} {price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        <span className="max-w-[42%] truncate rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{recipe.category}</span>
                      </div>
                    </div>

                    {/* Cart Badge */}
                    {cartItem && (
                      <div className="absolute top-2 right-2 w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
                        {cartItem.quantity}
                      </div>
                    )}

                    {/* Add overlay */}
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="w-10 h-10 bg-primary/90 text-primary-foreground rounded-full flex items-center justify-center shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
                        <Plus size={20} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Cart Sidebar (Desktop) */}
        <div className="hidden lg:flex flex-col w-[360px] glass rounded-[2rem] overflow-hidden">
          {/* Cart Header */}
          <div className="p-5 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <ShoppingCart size={20} />
              </div>
              <div>
                <h3 className="font-display text-base font-bold leading-tight">Carrinho</h3>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">{cartItemCount} {cartItemCount === 1 ? 'item' : 'itens'}</p>
              </div>
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart} className="text-xs text-destructive hover:text-destructive/80 font-semibold transition-colors">
                Limpar
              </button>
            )}
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <ShoppingCart size={40} className="text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Toque nos produtos para adicionar</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.recipeId} className="bg-secondary/50 rounded-xl p-3 flex gap-3 animate-fade-in">
                  {/* Thumbnail */}
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <Package size={18} />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-bold leading-snug">{item.name}</p>
                    <p className="text-xs font-medium tabular-nums text-muted-foreground">{symbol} {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} /un</p>
                    
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 mt-1.5">
                      <button 
                        onClick={() => updateQuantity(item.recipeId, -1)}
                        className="w-7 h-7 bg-secondary rounded-lg flex items-center justify-center hover:bg-secondary/80 transition-all"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.recipeId, 1)}
                        className="w-7 h-7 bg-secondary rounded-lg flex items-center justify-center hover:bg-secondary/80 transition-all"
                      >
                        <Plus size={14} />
                      </button>
                      <button 
                        onClick={() => removeFromCart(item.recipeId)}
                        className="ml-auto w-7 h-7 bg-destructive/10 text-destructive rounded-lg flex items-center justify-center hover:bg-destructive/20 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-extrabold tabular-nums">{symbol} {(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-border space-y-4">
              {/* Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{symbol} {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Custo</span>
                  <span className="text-muted-foreground">- {symbol} {cartCost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border">
                  <span className="font-bold">Lucro</span>
                  <span className="text-lg font-extrabold tabular-nums text-primary">{symbol} {cartProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Client NIF */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">NIF do Cliente (opcional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Ex: 5417865432"
                  value={clientNIF}
                  onChange={(e) => setClientNIF(e.target.value)}
                  className="w-full bg-secondary/60 border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Forma de Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { value: 'cash', label: 'Dinheiro', icon: Banknote },
                    { value: 'card', label: 'Multicaixa', icon: CreditCard },
                    { value: 'transfer', label: 'Transferência', icon: Receipt },
                  ] as const).map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setPaymentMethod(m.value)}
                      className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        paymentMethod === m.value
                          ? 'bg-primary text-primary-foreground border-primary shadow'
                          : 'bg-secondary/60 border-border text-foreground hover:bg-secondary'
                      }`}
                    >
                      <m.icon size={16} />
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>


              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                className="w-full bg-primary text-primary-foreground rounded-2xl py-4 font-bold text-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-[0.97]"
              >
                <Zap size={20} fill="currentColor" />
                Finalizar Venda
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Checkout Drawer */}
      {showCheckout && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowCheckout(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-[2rem] p-6 max-h-[85vh] flex flex-col animate-fade-in">
            {/* Handle */}
            <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4" />
            
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Carrinho ({cartItemCount})</h3>
              <button onClick={clearCart} className="text-xs text-destructive font-semibold">Limpar</button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {cart.map(item => (
                <div key={item.recipeId} className="bg-secondary/50 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <Package size={16} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.quantity}x {symbol} {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQuantity(item.recipeId, -1)} className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                      <Minus size={14} />
                    </button>
                    <span className="font-bold text-sm w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.recipeId, 1)} className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="font-bold text-sm flex-shrink-0">{symbol} {(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
              ))}
            </div>

            {/* Summary & Checkout */}
            <div className="space-y-3 pt-4 border-t border-border">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-bold text-lg">{symbol} {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Lucro estimado</span>
                <span className="font-bold text-primary">{symbol} {cartProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">NIF do Cliente (opcional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Ex: 5417865432"
                  value={clientNIF}
                  onChange={(e) => setClientNIF(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Forma de Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { value: 'cash', label: 'Dinheiro', icon: Banknote },
                    { value: 'card', label: 'Multicaixa', icon: CreditCard },
                    { value: 'transfer', label: 'Transferência', icon: Receipt },
                  ] as const).map(m => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setPaymentMethod(m.value)}
                      className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        paymentMethod === m.value
                          ? 'bg-primary text-primary-foreground border-primary shadow'
                          : 'bg-secondary border-border text-foreground'
                      }`}
                    >
                      <m.icon size={16} />
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-primary text-primary-foreground rounded-2xl py-4 font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all"
              >
                <Zap size={20} fill="currentColor" />
                Finalizar Venda
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Invoice Actions Dialog */}
      <Dialog open={showInvoiceActions} onOpenChange={setShowInvoiceActions}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              Venda Finalizada!
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              Fatura <strong>{lastInvoiceData?.invoiceNumber}</strong> — Total: <strong>{lastInvoiceData?.symbol} {lastInvoiceData?.total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-20 flex-col gap-2"
                onClick={() => { if (lastInvoiceData) printInvoice(lastInvoiceData); }}
              >
                <Printer className="h-6 w-6" />
                <span className="text-xs font-medium">Imprimir Recibo</span>
              </Button>
              <Button
                variant="outline"
                className="h-20 flex-col gap-2"
                onClick={() => { if (lastInvoiceData) downloadInvoicePDF(lastInvoiceData); }}
              >
                <FileText className="h-6 w-6" />
                <span className="text-xs font-medium">Fatura PDF</span>
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full" onClick={() => setShowInvoiceActions(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default POSSystem;
