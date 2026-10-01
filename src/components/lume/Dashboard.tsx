import React from 'react';
import { 
  TrendingUp, 
  CircleDollarSign,
  ClipboardList,
  PieChart, 
  Zap, 
  Sparkles,
  Trash2,
  ArrowRight,
  Settings,
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend
} from 'recharts';
import { Recipe, Sale, BusinessConfig, WasteRecord, TabType, Ingredient } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface DashboardProps {
  config: BusinessConfig;
  recipes: Recipe[];
  sales: Sale[];
  ingredients?: Ingredient[];
  wasteRecords: WasteRecord[];
  onQuickSale: () => void;
  onNavigate: (tab: TabType) => void;
}

type Alert = { title: string; detail: string; tab: TabType };

const Dashboard: React.FC<DashboardProps> = ({ config, recipes, sales, ingredients = [], wasteRecords, onQuickSale, onNavigate }) => {
  const alerts = React.useMemo<Alert[]>(() => {
    const list: Alert[] = [];
    const sym = CURRENCY_SYMBOLS[config.currency];
    const recipeCost = (r: Recipe, costOf: (id: string) => number | undefined) => {
      let c = 0;
      r.ingredients?.forEach((ri) => { const v = costOf(ri.ingredientId); if (v !== undefined) c += v * Number(ri.quantity); });
      return (c + (Number(r.packagingCost) || 0) + (Number(r.extraCost) || 0)) / (Number(r.yield) || 1);
    };
    const current = (id: string) => ingredients.find((i) => i.id === id)?.costPerUnit;
    const previous = (id: string) => {
      const ing = ingredients.find((i) => i.id === id);
      const last = ing?.purchases?.[ing.purchases.length - 1];
      return last ? last.previousCostPerUnit : ing?.costPerUnit;
    };
    const sheets = recipes.filter((r) => !r.isQuickProduct && r.ingredients?.length);

    // Aumentos de custo na última compra e impacto nas fichas
    ingredients.forEach((ing) => {
      const last = ing.purchases?.[ing.purchases.length - 1];
      if (!last || last.previousCostPerUnit <= 0) return;
      const pct = ((last.newCostPerUnit - last.previousCostPerUnit) / last.previousCostPerUnit) * 100;
      if (pct < 5) return;
      const affected = sheets.filter((r) => r.ingredients.some((ri) => ri.ingredientId === ing.id));
      list.push({
        title: `${ing.name} aumentou ${pct.toFixed(1)}%`,
        detail: affected.length ? `Afecta ${affected.length} ficha(s): ${affected.slice(0, 3).map((r) => r.name).join(', ')}.` : 'Nenhuma ficha técnica usa este ingrediente.',
        tab: 'inventory',
      });
    });

    // Fichas abaixo da margem desejada, com o custo actual dos ingredientes
    sheets.forEach((r) => {
      const price = Number(r.customPrice) || 0;
      if (price <= 0) return;
      const cost = recipeCost(r, current);
      const margin = ((price - cost) / price) * 100;
      const target = (Number(r.desiredMargin) || 0.5) * 100;
      if (margin < target - 0.5) {
        const before = recipeCost(r, previous);
        const beforeMargin = ((price - before) / price) * 100;
        list.push({
          title: `${r.name} abaixo da margem`,
          detail: `Margem actual ${margin.toFixed(1)}% (objectivo ${target.toFixed(0)}%)${Math.abs(beforeMargin - margin) >= 0.5 ? `, antes ${beforeMargin.toFixed(1)}%` : ''}. Custo ${sym} ${cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`,
          tab: 'recipes',
        });
      }
    });

    const low = ingredients.filter((i) => i.stock <= i.minStock);
    if (low.length) list.push({ title: `${low.length} ingrediente(s) abaixo do stock mínimo`, detail: low.slice(0, 4).map((i) => i.name).join(', '), tab: 'inventory' });
    return list.slice(0, 6);
  }, [ingredients, recipes, config.currency]);
  // Filtra vendas do mês corrente (Restaurante + Venda Rápida partilham o mesmo array `sales`)
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthlySales = React.useMemo(
    () => sales.filter((s) => {
      const d = new Date(s.timestamp);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }),
    [sales, currentMonth, currentYear]
  );

  const totalRevenue = monthlySales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalProfit = monthlySales.reduce((acc, s) => acc + s.profit, 0);
  const totalCost = monthlySales.reduce((acc, s) => acc + s.totalCost, 0);
  const avgMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const monthlyWaste = wasteRecords.filter((record) => {
    const date = new Date(record.timestamp);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).reduce((sum, record) => sum + Number(record.cost || 0), 0);
  const monthlyGoal = Number(config.monthlyGoal) || 0;
  const progressToGoal = monthlyGoal > 0 ? Math.min((totalProfit / monthlyGoal) * 100, 100) : 0;

  const chartData = recipes
    .map(r => ({
      name: r.name.length > 15 ? r.name.substring(0, 15) + '...' : r.name,
      lucro: (r.suggestedPrice || 0) - (r.totalCost || 0),
      custo: r.totalCost || 0
    }))
    .sort((a, b) => b.lucro - a.lucro)
    .slice(0, 6);

  const symbol = CURRENCY_SYMBOLS[config.currency];

  // Dynamic featured insight based on real sales data
  const featuredInsight = React.useMemo(() => {
    if (sales.length === 0 && recipes.length === 0) {
      return {
        title: "Sem dados ainda",
        description: "Registe vendas e crie fichas técnicas para receber insights personalizados.",
      };
    }

    // Aggregate profit & margin per recipe from actual sales
    const statsByRecipe = new Map<string, { name: string; profit: number; revenue: number; qty: number }>();
    sales.forEach((s) => {
      const recipe = recipes.find((r) => r.id === s.recipeId);
      const name = recipe?.name || 'Produto';
      const prev = statsByRecipe.get(s.recipeId) || { name, profit: 0, revenue: 0, qty: 0 };
      prev.profit += s.profit;
      prev.revenue += s.totalRevenue;
      prev.qty += s.quantity;
      statsByRecipe.set(s.recipeId, prev);
    });

    if (statsByRecipe.size > 0) {
      const ranked = Array.from(statsByRecipe.values()).sort((a, b) => b.profit - a.profit);
      const champion = ranked[0];
      if (champion && champion.profit > 0) {
        const margin = champion.revenue > 0 ? (champion.profit / champion.revenue) * 100 : 0;
        return {
          title: `${champion.name} é seu Campeão`,
          description: `Com margem de ${margin.toFixed(0)}% e ${champion.qty} vendas, foque em promover este produto.`,
        };
      }
    }

    // Fallback: use recipe with highest theoretical margin
    const rankedRecipes = [...recipes]
      .filter((r) => (r.suggestedPrice || 0) > 0 && (r.totalCost || 0) > 0)
      .map((r) => {
        const price = r.customPrice || r.suggestedPrice || 0;
        const profit = price - (r.totalCost || 0);
        const margin = price > 0 ? (profit / price) * 100 : 0;
        return { name: r.name, margin, profit };
      })
      .sort((a, b) => b.margin - a.margin);

    if (rankedRecipes.length > 0) {
      const top = rankedRecipes[0];
      return {
        title: `${top.name} tem maior potencial`,
        description: `Margem teórica de ${top.margin.toFixed(0)}%. Registe vendas para validar este produto como campeão.`,
      };
    }

    return {
      title: "Comece a registar vendas",
      description: "Assim que registar vendas, identificaremos o seu produto campeão automaticamente.",
    };
  }, [sales, recipes]);

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {config.logoUrl && (
            <img src={config.logoUrl} alt="Logo" className="w-14 h-14 rounded-2xl object-cover shadow-lg border border-border" />
          )}
          <div>
            <h2 className="font-display text-3xl font-bold">{config.name || 'O seu negócio'}</h2>
            <p className="text-muted-foreground mt-1">Custos, margem e desperdício do mês actual.</p>
          </div>
        </div>
        <Button 
          onClick={onQuickSale}
          className="h-12 px-6 font-bold shadow-lg shadow-primary/20"
        >
          <Zap size={20} fill="currentColor" />
          Registar venda
        </Button>
      </div>

      {recipes.length === 0 && sales.length === 0 && (
        <section className="border border-border bg-card p-6 shadow-sm md:p-8">
          <p className="text-xs font-bold uppercase text-primary">Primeiros passos</p>
          <h3 className="mt-2 font-display text-2xl font-bold">Transforme uma receita em clareza de lucro</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Configure o negócio, registe a receita que mais vende e depois acompanhe a margem com vendas reais.</p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              { title: 'Confirmar negócio', text: 'Dados, moeda e meta mensal', icon: Settings, tab: 'settings' as TabType },
              { title: 'Criar primeira ficha', text: 'Ingredientes, custos e preço', icon: ClipboardList, tab: 'recipes' as TabType },
              { title: 'Registar primeira venda', text: 'Validar a margem na prática', icon: CircleDollarSign, tab: 'sales' as TabType },
            ].map((step, index) => (
              <Button key={step.title} variant="ghost" onClick={() => onNavigate(step.tab)} className="group h-auto justify-start gap-4 rounded-none border border-border bg-secondary/35 p-4 text-left transition-colors hover:border-primary/60 hover:bg-primary/5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-card text-primary"><step.icon className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-primary">0{index + 1}</span><span className="block font-semibold">{step.title}</span><span className="block text-xs text-muted-foreground">{step.text}</span></span>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </Button>
            ))}
          </div>
        </section>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KPICard 
          title="Lucro Real" 
          value={`${symbol} ${totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={TrendingUp} 
        />
        <KPICard 
          title="Custo das Vendas" 
          value={`${symbol} ${totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={CircleDollarSign} 
        />
        <KPICard 
          title="Margem Média" 
          value={`${avgMargin.toFixed(1)}%`} 
          icon={PieChart} 
        />
        <KPICard 
          title="Desperdício" 
          value={`${symbol} ${monthlyWaste.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={Trash2} 
        />
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="lg:col-span-2 glass p-6 md:p-8 rounded-[2rem] space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-2">
              Progresso da Meta
              <span className="text-xs font-normal bg-primary/10 text-primary px-2 py-1 rounded-full border border-primary/20">Mensal</span>
            </h3>
            <span className="text-2xl font-black text-primary">{progressToGoal.toFixed(0)}%</span>
          </div>

          <div className="relative h-4 bg-secondary rounded-full overflow-hidden">
            <div 
              className="absolute inset-y-0 left-0 bg-primary transition-all duration-1000 shimmer"
              style={{ width: `${progressToGoal}%` }}
            />
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Objetivo: {symbol} {config.monthlyGoal.toLocaleString('pt-BR')}</span>
            <span className="text-muted-foreground">Restam {symbol} {Math.max(config.monthlyGoal - totalProfit, 0).toLocaleString('pt-BR')}</span>
          </div>

          {chartData.length > 0 && (
            <div className="h-[300px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    width={120} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: 'hsl(var(--accent))', border: 'none', borderRadius: '8px', color: 'hsl(var(--accent-foreground))' }}
                    formatter={(value: number) => `${symbol} ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="lucro" name="Lucro" stackId="a" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                  <Bar dataKey="custo" name="Custo" stackId="a" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* AI Insight Card - Compact */}
        <div className="glass p-6 rounded-[2rem] flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Sparkles size={18} />
            </div>
            <h3 className="font-bold text-base">Lume Insight</h3>
          </div>

          <div className="bg-secondary/40 border border-border/50 p-4 rounded-xl">
            <h4 className="font-semibold text-sm mb-1">{featuredInsight.title}</h4>
            <p className="text-xs text-muted-foreground leading-relaxed">{featuredInsight.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon: Icon }: {
  title: string;
  value: string;
  icon: React.ElementType;
}) => (
  <div className="glass p-6 rounded-[2rem] border border-border/50 hover:border-border transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
        <Icon size={24} />
      </div>
    </div>
    <div className="space-y-1">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <h4 className="text-2xl font-bold tracking-tight">{value}</h4>
    </div>
  </div>
);

export default Dashboard;
