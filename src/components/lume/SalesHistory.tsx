import React from 'react';
import { 
  History,
  Trash2,
  Calendar,
  TrendingUp,
  DollarSign,
} from 'lucide-react';
import { Sale, Recipe } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';

interface SalesHistoryProps {
  sales: Sale[];
  recipes: Recipe[];
  currency: string;
  onDelete: (id: string) => void;
}

const SalesHistory: React.FC<SalesHistoryProps> = ({ sales, recipes, currency, onDelete }) => {
  const symbol = CURRENCY_SYMBOLS[currency];

  const totalRevenue = sales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalProfit = sales.reduce((acc, s) => acc + s.profit, 0);
  const totalSales = sales.reduce((acc, s) => acc + s.quantity, 0);

  const getRecipeName = (recipeId: string) => {
    const recipe = recipes.find(r => r.id === recipeId);
    return recipe?.name || 'Produto Removido';
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold">Histórico de Vendas</h2>
        <p className="text-muted-foreground mt-1">Acompanhe todas as suas vendas registradas.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <DollarSign size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Faturamento Total</span>
          </div>
          <p className="text-2xl font-bold">{symbol} {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>
        
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
              <TrendingUp size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Lucro Total</span>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{symbol} {totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>
        
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center text-muted-foreground">
              <History size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Unidades Vendidas</span>
          </div>
          <p className="text-2xl font-bold">{totalSales}</p>
        </div>
      </div>

      {/* Sales List */}
      {sales.length === 0 ? (
        <div className="glass rounded-[2rem] p-12 text-center">
          <History size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Nenhuma venda registrada</h3>
          <p className="text-muted-foreground">Registre sua primeira venda no Dashboard.</p>
        </div>
      ) : (
        <div className="glass rounded-[2rem] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase">Produto</th>
                  <th className="text-center p-4 text-xs font-bold text-muted-foreground uppercase">Qtd</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Receita</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Lucro</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Data</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase"></th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <p className="font-medium">{getRecipeName(sale.recipeId)}</p>
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-secondary px-3 py-1 rounded-full text-sm font-bold">
                        {sale.quantity}x
                      </span>
                    </td>
                    <td className="p-4 text-right font-medium">
                      {symbol} {sale.totalRevenue.toFixed(2)}
                    </td>
                    <td className="p-4 text-right font-bold text-emerald-400">
                      {symbol} {sale.profit.toFixed(2)}
                    </td>
                    <td className="p-4 text-right text-sm text-muted-foreground">
                      <span className="flex items-center justify-end gap-1">
                        <Calendar size={14} />
                        {formatDate(sale.timestamp)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => onDelete(sale.id)}
                        className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesHistory;
