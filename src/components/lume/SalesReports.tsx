import React from 'react';
import { TrendingUp, DollarSign, Receipt, Trophy, Calendar, BarChart3, Printer } from 'lucide-react';
import { Sale, Recipe } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface Props {
  sales: Sale[];
  recipes: Recipe[];
  currency: string;
}

type Period = 'today' | '7d' | '30d' | 'all';

const SalesReports: React.FC<Props> = ({ sales, recipes, currency }) => {
  const symbol = CURRENCY_SYMBOLS[currency] || '';
  const [period, setPeriod] = React.useState<Period>('30d');

  const filtered = React.useMemo(() => {
    if (period === 'all') return sales;
    const now = new Date();
    const start = new Date(now);
    if (period === 'today') start.setHours(0, 0, 0, 0);
    else if (period === '7d') start.setDate(now.getDate() - 7);
    else if (period === '30d') start.setDate(now.getDate() - 30);
    return sales.filter(s => new Date(s.timestamp) >= start);
  }, [sales, period]);

  const totals = React.useMemo(() => {
    const revenue = filtered.reduce((s, x) => s + (x.totalRevenue || 0), 0);
    const cost = filtered.reduce((s, x) => s + (x.totalCost || 0), 0);
    const profit = revenue - cost;
    const count = filtered.length;
    const items = filtered.reduce((s, x) => s + (x.quantity || 0), 0);
    const avgTicket = count > 0 ? revenue / count : 0;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { revenue, cost, profit, count, items, avgTicket, margin };
  }, [filtered]);

  const topProducts = React.useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number; profit: number }>();
    filtered.forEach(s => {
      const cur = map.get(s.recipeId) || { qty: 0, revenue: 0, profit: 0 };
      cur.qty += s.quantity || 0;
      cur.revenue += s.totalRevenue || 0;
      cur.profit += s.profit || 0;
      map.set(s.recipeId, cur);
    });
    return Array.from(map.entries())
      .map(([id, v]) => ({
        id,
        name: recipes.find(r => r.id === id)?.name || 'Produto removido',
        ...v,
      }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 10);
  }, [filtered, recipes]);

  const paymentBreakdown = React.useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    filtered.forEach(s => {
      const key = s.paymentMethod || 'Não informado';
      const cur = map.get(key) || { count: 0, revenue: 0 };
      cur.count += 1;
      cur.revenue += s.totalRevenue || 0;
      map.set(key, cur);
    });
    return Array.from(map.entries()).map(([name, v]) => ({ name, ...v }));
  }, [filtered]);

  const maxTop = topProducts[0]?.qty || 1;

  const stat = (icon: React.ReactNode, label: string, value: string, sub?: string) => (
    <div className="glass rounded-2xl p-5 border border-border">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </div>
  );

  const periods: { id: Period; label: string }[] = [
    { id: 'today', label: 'Hoje' },
    { id: '7d', label: '7 dias' },
    { id: '30d', label: '30 dias' },
    { id: 'all', label: 'Tudo' },
  ];

  return (
    <div className="space-y-6" data-print-content>
      <div className="flex items-center justify-between flex-wrap gap-3 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <BarChart3 size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Relatórios de Vendas</h2>
            <p className="text-sm text-muted-foreground">Analise desempenho, produtos e ticket médio</p>
          </div>
        </div>
        <div className="flex gap-2 bg-secondary p-1 rounded-xl">
          {periods.map(p => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                period === p.id ? 'bg-background shadow text-primary' : 'text-muted-foreground'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-semibold shadow hover:opacity-90 transition"
        >
          <Printer size={18} /> Imprimir Relatório
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stat(<DollarSign size={18} />, 'Receita', `${symbol} ${totals.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, `${totals.count} vendas`)}
        {stat(<TrendingUp size={18} />, 'Lucro', `${symbol} ${totals.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, `Margem ${totals.margin.toFixed(1)}%`)}
        {stat(<Receipt size={18} />, 'Ticket Médio', `${symbol} ${totals.avgTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, `${totals.items} itens`)}
        {stat(<Calendar size={18} />, 'Custo (CMV)', `${symbol} ${totals.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, `${totals.revenue > 0 ? ((totals.cost / totals.revenue) * 100).toFixed(1) : 0}% da receita`)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={18} className="text-primary" />
            <h3 className="font-bold text-lg">Produtos Mais Vendidos</h3>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Sem vendas no período.</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((p, idx) => (
                <div key={p.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium truncate">
                      <span className="text-muted-foreground mr-2">#{idx + 1}</span>{p.name}
                    </span>
                    <span className="text-muted-foreground whitespace-nowrap ml-2">
                      {p.qty}x · {symbol} {p.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${(p.qty / maxTop) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass rounded-2xl p-6 border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Receipt size={18} className="text-primary" />
            <h3 className="font-bold text-lg">Por Forma de Pagamento</h3>
          </div>
          {paymentBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Sem dados no período.</p>
          ) : (
            <div className="space-y-3">
              {paymentBreakdown.map(p => (
                <div key={p.name} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border">
                  <div>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.count} vendas</div>
                  </div>
                  <div className="font-bold text-primary">{symbol} {p.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesReports;
