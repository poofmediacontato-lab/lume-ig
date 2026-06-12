import React from 'react';
import { ArrowDownRight, CalendarDays, Landmark, Receipt, TrendingUp, WalletCards } from 'lucide-react';
import { BusinessConfig, Recipe, Sale } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface TreasuryProps {
  sales: Sale[];
  recipes: Recipe[];
  config: BusinessConfig;
}

const Treasury: React.FC<TreasuryProps> = ({ sales, recipes, config }) => {
  const symbol = CURRENCY_SYMBOLS[config.currency];
  const [period, setPeriod] = React.useState<'today' | 'month' | 'all'>('month');

  const filteredSales = React.useMemo(() => {
    const now = new Date();
    return sales.filter((sale) => {
      const saleDate = new Date(sale.timestamp);
      if (period === 'today') {
        return saleDate.toDateString() === now.toDateString();
      }
      if (period === 'month') {
        return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [sales, period]);

  const totals = React.useMemo(() => {
    const revenue = filteredSales.reduce((sum, sale) => sum + sale.totalRevenue, 0);
    const cost = filteredSales.reduce((sum, sale) => sum + sale.totalCost, 0);
    const profit = filteredSales.reduce((sum, sale) => sum + sale.profit, 0);
    const units = filteredSales.reduce((sum, sale) => sum + sale.quantity, 0);
    return {
      revenue,
      cost,
      profit,
      units,
      averageTicket: filteredSales.length > 0 ? revenue / filteredSales.length : 0,
      margin: revenue > 0 ? (profit / revenue) * 100 : 0,
    };
  }, [filteredSales]);

  const paymentRows = React.useMemo(() => {
    const grouped = new Map<string, { total: number; count: number }>();
    filteredSales.forEach((sale) => {
      const method = sale.paymentMethod || 'Não informado';
      const current = grouped.get(method) || { total: 0, count: 0 };
      grouped.set(method, { total: current.total + sale.totalRevenue, count: current.count + 1 });
    });
    return Array.from(grouped.entries())
      .map(([method, data]) => ({ method, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [filteredSales]);

  const latestSales = filteredSales.slice(0, 6);

  const recipeName = (recipeId: string) => recipes.find((recipe) => recipe.id === recipeId)?.name || 'Produto removido';
  const money = (value: number) => `${symbol} ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <Landmark className="text-primary" size={30} />
            Tesouraria
          </h2>
          <p className="text-muted-foreground mt-1">Entradas, custos e lucro real das vendas registadas.</p>
        </div>

        <div className="inline-flex bg-secondary border border-border rounded-2xl p-1 self-start lg:self-auto">
          {[
            { id: 'today', label: 'Hoje' },
            { id: 'month', label: 'Mês' },
            { id: 'all', label: 'Tudo' },
          ].map((option) => (
            <button
              key={option.id}
              onClick={() => setPeriod(option.id as 'today' | 'month' | 'all')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                period === option.id ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <TreasuryCard title="Entradas" value={money(totals.revenue)} icon={WalletCards} />
        <TreasuryCard title="Custos" value={money(totals.cost)} icon={ArrowDownRight} tone="muted" />
        <TreasuryCard title="Lucro Real" value={money(totals.profit)} icon={TrendingUp} tone="profit" />
        <TreasuryCard title="Ticket Médio" value={money(totals.averageTicket)} icon={Receipt} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 glass rounded-[2rem] overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-xl">Fluxo de Caixa</h3>
              <p className="text-sm text-muted-foreground">{filteredSales.length} faturas · {totals.units} unidades · margem {totals.margin.toFixed(1)}%</p>
            </div>
            <CalendarDays className="text-primary" size={22} />
          </div>

          {latestSales.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">Sem movimentos neste período.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase">Fatura</th>
                    <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase">Produto</th>
                    <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Entrada</th>
                    <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Lucro</th>
                  </tr>
                </thead>
                <tbody>
                  {latestSales.map((sale) => (
                    <tr key={sale.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/30 transition-colors">
                      <td className="p-4 font-mono text-xs text-muted-foreground">{sale.invoiceNumber || sale.id}</td>
                      <td className="p-4">
                        <p className="font-medium">{recipeName(sale.recipeId)}</p>
                        <p className="text-xs text-muted-foreground">{new Date(sale.timestamp).toLocaleDateString('pt-BR')} · {sale.paymentMethod || 'Pagamento não informado'}</p>
                      </td>
                      <td className="p-4 text-right font-semibold">{money(sale.totalRevenue)}</td>
                      <td className="p-4 text-right font-bold text-emerald-500">{money(sale.profit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="glass rounded-[2rem] p-6 space-y-5">
          <div>
            <h3 className="font-bold text-xl">Métodos de Pagamento</h3>
            <p className="text-sm text-muted-foreground mt-1">Distribuição das entradas no período.</p>
          </div>

          {paymentRows.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem pagamentos registados.</p>
          ) : (
            <div className="space-y-3">
              {paymentRows.map((row) => {
                const percent = totals.revenue > 0 ? (row.total / totals.revenue) * 100 : 0;
                return (
                  <div key={row.method} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium truncate">{row.method}</span>
                      <span className="text-muted-foreground">{money(row.total)}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const TreasuryCard = ({ title, value, icon: Icon, tone }: { title: string; value: string; icon: React.ElementType; tone?: 'profit' | 'muted' }) => (
  <div className="glass p-6 rounded-2xl border border-border/50">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tone === 'profit' ? 'bg-emerald-500/10 text-emerald-500' : tone === 'muted' ? 'bg-secondary text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
        <Icon size={22} />
      </div>
    </div>
    <p className="text-sm font-medium text-muted-foreground">{title}</p>
    <p className="text-2xl font-bold mt-1">{value}</p>
  </div>
);

export default Treasury;