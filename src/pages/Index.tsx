import React from 'react';
import Layout from '@/components/lume/Layout';
import Dashboard from '@/components/lume/Dashboard';
import Recipes from '@/components/lume/Recipes';
import Inventory from '@/components/lume/Inventory';
import SalesHistory from '@/components/lume/SalesHistory';
import POSSystem from '@/components/lume/POSSystem';
import RestaurantPOS from '@/components/lume/RestaurantPOS';
import Operations from '@/components/lume/Operations';
import Settings from '@/components/lume/Settings';
import Products from '@/components/lume/Products';
import SalesReports from '@/components/lume/SalesReports';
import CustomerCredit from '@/components/lume/CustomerCredit';
import { Button } from '@/components/ui/button';
import { BarChart3, CreditCard, History, ShoppingBag, UtensilsCrossed } from 'lucide-react';

import RegisterSaleModal from '@/components/lume/RegisterSaleModal';
import InstallAppButton from '@/components/lume/InstallAppButton';
import { Recipe, Ingredient, Sale, BusinessConfig, ShoppingItem, TabType, WasteRecord } from '@/types';
import { generateInvoiceNumber, generateCreditNoteNumber, printInvoice, InvoiceData } from '@/lib/invoice';
import { CURRENCY_SYMBOLS } from '@/constants';

import { INITIAL_CONFIG, MOCK_INGREDIENTS, MOCK_RECIPES, MOCK_SALES } from '@/constants';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { hydrateFromCloud, schedulePush } from '@/lib/cloudSync';
import OnboardingWizard from '@/components/lume/OnboardingWizard';

const Index: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = React.useState<TabType>('dashboard');
  const [salesSubTab, setSalesSubTab] = React.useState<'restaurant' | 'pos' | 'history' | 'reports' | 'credit'>('pos');
  const isSalesCollapsed = activeTab === 'sales' && (salesSubTab === 'restaurant' || salesSubTab === 'pos');
  const [syncing, setSyncing] = React.useState(false);
  const [isSaleModalOpen, setIsSaleModalOpen] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);
  const isFirstRun = React.useRef(!localStorage.getItem('lume_config'));
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  // State
  const [config, setConfig] = React.useState<BusinessConfig>(() => {
    const saved = localStorage.getItem('lume_config');
    return saved ? JSON.parse(saved) : INITIAL_CONFIG;
  });

  const [ingredients, setIngredients] = React.useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('lume_ingredients');
    return saved ? JSON.parse(saved) : isFirstRun.current ? [] : MOCK_INGREDIENTS;
  });

  const [recipes, setRecipes] = React.useState<Recipe[]>(() => {
    const saved = localStorage.getItem('lume_recipes');
    return saved ? JSON.parse(saved) : isFirstRun.current ? [] : MOCK_RECIPES;
  });

  const [sales, setSales] = React.useState<Sale[]>(() => {
    const saved = localStorage.getItem('lume_sales');
    return saved ? JSON.parse(saved) : isFirstRun.current ? [] : MOCK_SALES;
  });

  const [shoppingList, setShoppingList] = React.useState<ShoppingItem[]>(() => {
    const saved = localStorage.getItem('lume_shopping');
    return saved ? JSON.parse(saved) : [];
  });

  const [wasteRecords, setWasteRecords] = React.useState<WasteRecord[]>(() => {
    const saved = localStorage.getItem('lume_waste');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist to localStorage (with quota-error handling)
  const safeSetItem = React.useCallback((key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err: any) {
      console.error('[lume] localStorage save failed', key, err);
      toast({
        title: 'Armazenamento cheio',
        description: 'Não foi possível guardar os dados (imagem muito grande ou memória cheia). Reduza as imagens ou exporte/limpe dados antigos.',
        variant: 'destructive',
      });
    }
  }, [toast]);

  React.useEffect(() => { safeSetItem('lume_config', config); }, [config, safeSetItem]);
  React.useEffect(() => { safeSetItem('lume_ingredients', ingredients); }, [ingredients, safeSetItem]);
  React.useEffect(() => { safeSetItem('lume_recipes', recipes); }, [recipes, safeSetItem]);
  React.useEffect(() => { safeSetItem('lume_sales', sales); }, [sales, safeSetItem]);
  React.useEffect(() => { safeSetItem('lume_shopping', shoppingList); }, [shoppingList, safeSetItem]);
  React.useEffect(() => { safeSetItem('lume_waste', wasteRecords); }, [wasteRecords, safeSetItem]);

  // Cloud sync: hydrate from Supabase on login, then push changes.
  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      setSyncing(true);
      const wasHydrated = await hydrateFromCloud(user.id);
      if (cancelled) return;
      if (wasHydrated) {
        // Re-read localStorage into state after cloud restore
        try {
          const c = localStorage.getItem('lume_config');
          if (c) {
            const cloudConfig = JSON.parse(c) as BusinessConfig;
            setConfig(cloudConfig.onboardingCompleted === undefined ? { ...cloudConfig, onboardingCompleted: true } : cloudConfig);
            isFirstRun.current = false;
          }
          const i = localStorage.getItem('lume_ingredients'); if (i) setIngredients(JSON.parse(i));
          const r = localStorage.getItem('lume_recipes'); if (r) setRecipes(JSON.parse(r));
          const s = localStorage.getItem('lume_sales'); if (s) setSales(JSON.parse(s));
          const sh = localStorage.getItem('lume_shopping'); if (sh) setShoppingList(JSON.parse(sh));
          const w = localStorage.getItem('lume_waste'); if (w) setWasteRecords(JSON.parse(w));
          toast({ title: 'Dados sincronizados', description: 'Os seus dados foram carregados da nuvem.' });
        } catch (e) { console.error(e); }
      }
      setHydrated(true);
      setShowOnboarding(isFirstRun.current);
      setSyncing(false);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Push to cloud whenever any tracked slice changes (after hydration)
  React.useEffect(() => {
    if (!user || !hydrated) return;
    schedulePush(user.id);
  }, [user, hydrated, config, ingredients, recipes, sales, shoppingList, wasteRecords]);

  // Also push when taxonomy (categories/subcategories) changes in localStorage
  React.useEffect(() => {
    if (!user || !hydrated) return;
    const handler = () => schedulePush(user.id);
    window.addEventListener('lume:taxonomy-updated', handler);
    window.addEventListener('lume:data-updated', handler);
    return () => {
      window.removeEventListener('lume:taxonomy-updated', handler);
      window.removeEventListener('lume:data-updated', handler);
    };
  }, [user, hydrated]);



  // Handlers
  const saveRecipe = (recipe: Recipe) => {
    setSyncing(true);
    const exists = recipes.find(r => r.id === recipe.id);
    if (exists) {
      setRecipes(recipes.map(r => r.id === recipe.id ? recipe : r));
    } else {
      setRecipes([...recipes, recipe]);
    }
    toast({
      title: "Ficha salva!",
      description: `${recipe.name} foi ${exists ? 'atualizada' : 'criada'} com sucesso.`,
    });
    setTimeout(() => setSyncing(false), 500);
  };

  const deleteRecipe = (id: string) => {
    setRecipes(recipes.filter(r => r.id !== id));
    toast({
      title: "Ficha removida",
      description: "A ficha técnica foi excluída.",
    });
  };

  const saveIngredient = (ingredient: Ingredient) => {
    setSyncing(true);
    const exists = ingredients.find(i => i.id === ingredient.id);
    if (exists) {
      setIngredients(ingredients.map(i => i.id === ingredient.id ? ingredient : i));
    } else {
      setIngredients([...ingredients, ingredient]);
    }
    toast({
      title: "Insumo salvo!",
      description: `${ingredient.name} foi ${exists ? 'atualizado' : 'adicionado'}.`,
    });
    setTimeout(() => setSyncing(false), 500);
  };

  const deleteIngredient = (id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id));
    toast({
      title: "Insumo removido",
      description: "O insumo foi excluído do estoque.",
    });
  };

  const handleConfirmSale = (recipeId: string, quantity: number, extras?: { clientNIF?: string; paymentMethod?: string; invoiceNumber?: string }) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    setSyncing(true);
    const sellingPrice = recipe.customPrice || recipe.suggestedPrice || 0;
    const totalRevenue = sellingPrice * quantity;
    const totalCost = (recipe.totalCost || 0) * quantity;

    const newSale: Sale = {
      id: 'sale-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      recipeId,
      quantity,
      totalRevenue,
      totalCost,
      profit: totalRevenue - totalCost,
      timestamp: new Date().toISOString(),
      invoiceNumber: extras?.invoiceNumber || generateInvoiceNumber(),
      clientNIF: extras?.clientNIF,
      paymentMethod: extras?.paymentMethod,
    };

    setSales([newSale, ...sales]);

    // Quick product: deduct from product's own stock, no ingredient deduction
    if (recipe.isQuickProduct) {
      setRecipes(prev => prev.map(r =>
        r.id === recipe.id
          ? { ...r, stock: Math.max(0, (Number(r.stock) || 0) - quantity) }
          : r
      ));
      const symbol = config.currency === 'BRL' ? 'R$' : config.currency === 'AOA' ? 'Kz' : 'MT';
      toast({
        title: "Venda registrada!",
        description: `${quantity}x ${recipe.name} — Lucro: ${symbol} ${(totalRevenue - totalCost).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      });
      setTimeout(() => setSyncing(false), 500);
      return;
    }

    // Recipe: deduzir estoque (proporcionalmente ao rendimento)
    const recipeYield = recipe.yield || 1;
    const deductions: string[] = [];
    recipe.ingredients.forEach(ri => {
      const ing = ingredients.find(i => i.id === ri.ingredientId);
      if (ing) {
        const isMetric = ing.unit === 'kg' || ing.unit === 'l';
        const divisor = isMetric ? 1000 : 1;
        // ri.quantity é para o lote inteiro, dividir pelo rendimento para obter por unidade
        const deductionPerUnit = ri.quantity / divisor / recipeYield;
        const deduction = deductionPerUnit * quantity;
        const displayUnit = ing.unit;
        const formatted = isMetric ? deduction.toFixed(3) : deduction.toFixed(1);
        deductions.push(`${ing.name}: -${formatted} ${displayUnit}`);
        setIngredients(prev => prev.map(i => 
          i.id === ing.id 
            ? { ...i, stock: Math.max(0, Number(i.stock) - deduction) }
            : i
        ));
      }
    });

    const symbol = config.currency === 'BRL' ? 'R$' : config.currency === 'AOA' ? 'Kz' : 'MT';
    toast({
      title: "Venda registrada!",
      description: `${quantity}x ${recipe.name} - Lucro: ${symbol} ${(totalRevenue - totalCost).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${deductions.length > 0 ? `\nEstoque deduzido: ${deductions.join(', ')}` : ''}`,
    });
    setTimeout(() => setSyncing(false), 500);
  };

  const deleteSale = (id: string) => {
    setSales(sales.filter(s => s.id !== id));
    toast({
      title: "Venda removida",
      description: "O registro foi excluído do histórico.",
    });
  };

  const cancelSale = (id: string, reason: string) => {
    const original = sales.find(s => s.id === id);
    if (!original || original.docType === 'NC' || original.canceledByNC) return;
    const recipe = recipes.find(r => r.id === original.recipeId);
    const ncNumber = generateCreditNoteNumber();
    const now = new Date();

    const ncSale: Sale = {
      id: 'nc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      recipeId: original.recipeId,
      quantity: -Math.abs(original.quantity),
      totalRevenue: -Math.abs(original.totalRevenue),
      totalCost: -Math.abs(original.totalCost),
      profit: -Math.abs(original.profit),
      timestamp: now.toISOString(),
      invoiceNumber: ncNumber,
      clientNIF: original.clientNIF,
      paymentMethod: original.paymentMethod,
      docType: 'NC',
      originalInvoice: original.invoiceNumber,
      cancelReason: reason,
    };

    setSales(prev => [
      ncSale,
      ...prev.map(s => s.id === id ? { ...s, canceledByNC: ncNumber } : s),
    ]);

    // Repor stock (quick product) ou insumos (receita)
    if (recipe?.isQuickProduct) {
      setRecipes(prev => prev.map(r =>
        r.id === recipe.id
          ? { ...r, stock: (Number(r.stock) || 0) + Math.abs(original.quantity) }
          : r
      ));
    } else if (recipe) {
      const recipeYield = recipe.yield || 1;
      recipe.ingredients.forEach(ri => {
        const ing = ingredients.find(i => i.id === ri.ingredientId);
        if (!ing) return;
        const isMetric = ing.unit === 'kg' || ing.unit === 'l';
        const divisor = isMetric ? 1000 : 1;
        const perUnit = ri.quantity / divisor / recipeYield;
        const restore = perUnit * Math.abs(original.quantity);
        setIngredients(prev => prev.map(i =>
          i.id === ing.id ? { ...i, stock: Number(i.stock) + restore } : i
        ));
      });
    }

    // Imprimir automaticamente a NC
    const symbol = CURRENCY_SYMBOLS[config.currency];
    const qty = Math.abs(original.quantity);
    const revenue = Math.abs(original.totalRevenue);
    const nc: InvoiceData = {
      businessName: config.name || 'Lume',
      businessAddress: config.address,
      businessNIF: config.nif,
      businessLogoUrl: config.logoUrl,
      clientNIF: original.clientNIF,
      invoiceNumber: ncNumber,
      date: now.toLocaleDateString('pt-BR'),
      time: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      items: [{
        name: recipe?.name || 'Produto',
        quantity: qty,
        unitPrice: qty > 0 ? revenue / qty : revenue,
        totalPrice: revenue,
        vatRate: recipe?.vatRate,
      }],
      subtotal: revenue,
      total: revenue,
      paymentMethod: original.paymentMethod,
      currency: config.currency,
      symbol,
      docType: 'NC',
      originalInvoice: original.invoiceNumber,
      cancelReason: reason,
    };
    printInvoice(nc);

    toast({
      title: `Nota de Crédito ${ncNumber} emitida`,
      description: `Fatura ${original.invoiceNumber} anulada. Stock reposto.`,
    });
  };

  const saveConfig = (newConfig: BusinessConfig) => {
    setConfig(newConfig);
    toast({
      title: "Configurações salvas!",
      description: "Suas preferências foram atualizadas.",
    });
  };

  const completeOnboarding = (newConfig: BusinessConfig, createRecipe: boolean) => {
    setConfig(newConfig);
    setShowOnboarding(false);
    if (createRecipe) setActiveTab('recipes');
    toast({ title: 'Negócio configurado', description: createRecipe ? 'Agora registe a receita que mais vende.' : 'O seu painel está pronto.' });
  };


  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      syncing={syncing}
      collapsed={isSalesCollapsed}
    >
      {activeTab === 'dashboard' && (
        <Dashboard 
          config={config} 
          recipes={recipes} 
          sales={sales} 
          ingredients={ingredients}
          wasteRecords={wasteRecords}
          onQuickSale={() => setIsSaleModalOpen(true)}
          onNavigate={setActiveTab}
        />
      )}
      {activeTab === 'recipes' && (
        <Recipes 
          recipes={recipes.filter(r => !r.isQuickProduct)} 
          ingredients={ingredients}
          currency={config.currency}
          onSave={saveRecipe}
          onDelete={deleteRecipe}
        />
      )}
      {activeTab === 'products' && (
        <Products 
          recipes={recipes}
          currency={config.currency}
          onSave={saveRecipe}
          onDelete={deleteRecipe}
        />
      )}
      {activeTab === 'inventory' && (
        <Inventory 
          ingredients={ingredients}
          currency={config.currency}
          onSave={saveIngredient}
          onDelete={deleteIngredient}
        />
      )}
      {activeTab === 'sales' && (
        <div className="sales-workspace space-y-5">
          {/* Sub-tabs */}
          <div className="flex gap-2 flex-wrap border-b border-border/70 pb-4" role="tablist" aria-label="Áreas de vendas">
            {([
              { id: 'pos', label: 'Venda Rápida', icon: ShoppingBag },
              { id: 'restaurant', label: 'Restaurante', icon: UtensilsCrossed },
              { id: 'history', label: 'Histórico / Anular (NC)', icon: History },
              { id: 'reports', label: 'Relatórios', icon: BarChart3 },
              { id: 'credit', label: 'Crédito', icon: CreditCard },
            ] as const).map(t => (
              <Button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={salesSubTab === t.id}
                onClick={() => setSalesSubTab(t.id)}
                variant={salesSubTab === t.id ? 'default' : 'secondary'}
                className={`h-10 rounded-lg px-4 text-[13px] font-bold ${
                  salesSubTab === t.id
                    ? 'shadow-sm shadow-primary/20'
                    : 'text-secondary-foreground'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </Button>
            ))}
          </div>

          {salesSubTab === 'restaurant' ? (
            <RestaurantPOS
              recipes={recipes}
              currency={config.currency}
              config={config}
              onConfirmSale={handleConfirmSale}
            />
          ) : salesSubTab === 'pos' ? (
            <POSSystem 
              recipes={recipes}
              currency={config.currency}
               businessName={config.name}
               businessAddress={config.address}
               businessNIF={config.nif}
               businessLogoUrl={config.logoUrl}
               onConfirmSale={handleConfirmSale}
            />
          ) : salesSubTab === 'history' ? (
            <SalesHistory 
              sales={sales} 
              recipes={recipes} 
              currency={config.currency} 
              config={config}
              onDelete={deleteSale}
              onCancel={cancelSale}
            />
          ) : salesSubTab === 'reports' ? (
            <SalesReports sales={sales} recipes={recipes} currency={config.currency} />
          ) : (
            <CustomerCredit currency={config.currency} />
          )}
        </div>
      )}
      {activeTab === 'operations' && (
        <Operations 
          shoppingList={shoppingList}
          setShoppingList={setShoppingList}
          config={config}
          ingredients={ingredients}
          recipes={recipes}
          wasteRecords={wasteRecords}
          setWasteRecords={setWasteRecords}
          setIngredients={setIngredients}
        />
      )}
      {activeTab === 'settings' && (
        <Settings 
          config={config} 
          onSave={saveConfig} 
        />
      )}

      <RegisterSaleModal 
        isOpen={isSaleModalOpen}
        onClose={() => setIsSaleModalOpen(false)}
        recipes={recipes}
        currency={config.currency}
        onConfirm={handleConfirmSale}
      />
      <InstallAppButton />
      {hydrated && showOnboarding && (
        <OnboardingWizard config={config} onComplete={completeOnboarding} />
      )}
    </Layout>
  );
};

export default Index;
