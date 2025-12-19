import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Target, 
  PieChart, 
  Zap, 
  Sparkles,
  ArrowUpRight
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
import { Recipe, Sale, BusinessConfig } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface DashboardProps {
  config: BusinessConfig;
  recipes: Recipe[];
  sales: Sale[];
  onQuickSale: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ config, recipes, sales, onQuickSale }) => {
  const totalRevenue = sales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);
  const avgMargin = sales.length > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const progressToGoal = Math.min((totalProfit / config.monthlyGoal) * 100, 100);

  const chartData = recipes
    .map(r => ({
      name: r.name.length > 15 ? r.name.substring(0, 15) + '...' : r.name,
      lucro: (r.suggestedPrice || 0) - (r.totalCost || 0),
      custo: r.totalCost || 0
    }))
    .sort((a, b) => b.lucro - a.lucro)
    .slice(0, 6);

  const symbol = CURRENCY_SYMBOLS[config.currency];

  const insights = [
    {
      title: "Otimize seu Bolo de Cenoura",
      description: "Aumentar o preço em 10% pode gerar R$ 150 extras mensais sem perder clientes.",
      impact: "alto"
    },
    {
      title: "Estoque de Farinha Baixo",
      description: "Você tem apenas 2kg. Considere fazer uma reposição esta semana.",
      impact: "médio"
    },
    {
      title: "Brigadeiro é seu Campeão",
      description: "Com margem de 70%, foque em promover este produto nas redes sociais.",
      impact: "alto"
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Olá, {config.name.split(' ')[0]}</h2>
          <p className="text-muted-foreground mt-1">Veja como sua operação está performando hoje.</p>
        </div>
        <button 
          onClick={onQuickSale}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 active:scale-95"
        >
          <Zap size={20} fill="currentColor" />
          Registrar Venda
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KPICard 
          title="Lucro Real" 
          value={`${symbol} ${totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={TrendingUp} 
          trend="+12%" 
          positive
        />
        <KPICard 
          title="Faturamento" 
          value={`${symbol} ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} 
          icon={DollarSign} 
        />
        <KPICard 
          title="Margem Média" 
          value={`${avgMargin.toFixed(1)}%`} 
          icon={PieChart} 
          positive={avgMargin > 50}
        />
        <KPICard 
          title="Fichas Ativas" 
          value={recipes.length.toString()} 
          icon={Target} 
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
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                    formatter={(value: number) => `${symbol} ${value.toFixed(2)}`}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="lucro" name="Lucro" stackId="a" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} />
                  <Bar dataKey="custo" name="Custo" stackId="a" fill="#334155" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* AI Insights Card */}
        <div className="glass p-6 md:p-8 rounded-[2rem] flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Lume Insights</h3>
              <p className="text-xs text-muted-foreground">Baseado no seu histórico</p>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            {insights.map((insight, idx) => (
              <div key={idx} className="bg-secondary/40 border border-border/50 p-4 rounded-2xl hover:bg-secondary/60 transition-colors group cursor-default">
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${
                    insight.impact === 'alto' ? 'text-primary' : 'text-muted-foreground'
                  }`}>{insight.impact} impacto</span>
                  <ArrowUpRight size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon: Icon, trend, positive }: {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: string;
  positive?: boolean;
}) => (
  <div className="glass p-6 rounded-[2rem] border border-border/50 hover:border-border transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
        <Icon size={24} />
      </div>
      {trend && (
        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-destructive/10 text-destructive'}`}>
          {trend}
        </span>
      )}
    </div>
    <div className="space-y-1">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <h4 className="text-2xl font-bold tracking-tight">{value}</h4>
    </div>
  </div>
);

export default Dashboard;
