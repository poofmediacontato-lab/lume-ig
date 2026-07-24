import React from 'react';
import {
  History,
  Trash2,
  Calendar,
  TrendingUp,
  DollarSign,
  Search,
  Printer,
  FileDown,
  X,
  Receipt,
  Ban,
} from 'lucide-react';
import { Sale, Recipe, BusinessConfig } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';
import { printInvoice, downloadInvoicePDF, InvoiceData } from '@/lib/invoice';

interface SalesHistoryProps {
  sales: Sale[];
  recipes: Recipe[];
  currency: string;
  config?: BusinessConfig;
  onDelete: (id: string) => void;
  onCancel?: (id: string, reason: string) => void;
}

const SalesHistory: React.FC<SalesHistoryProps> = ({ sales, recipes, currency, config, onDelete, onCancel }) => {
  const symbol = CURRENCY_SYMBOLS[currency];
  const [search, setSearch] = React.useState('');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');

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

  const filteredSales = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      // search by invoice number or product name
      if (q) {
        const inv = (s.invoiceNumber || '').toLowerCase();
        const name = getRecipeName(s.recipeId).toLowerCase();
        const nif = (s.clientNIF || '').toLowerCase();
        if (!inv.includes(q) && !name.includes(q) && !nif.includes(q)) return false;
      }
      const ts = new Date(s.timestamp).getTime();
      if (dateFrom) {
        const from = new Date(dateFrom + 'T00:00:00').getTime();
        if (ts < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo + 'T23:59:59').getTime();
        if (ts > to) return false;
      }
      return true;
    });
  }, [sales, search, dateFrom, dateTo, recipes]);

  const totalRevenue = filteredSales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalProfit = filteredSales.reduce((acc, s) => acc + s.profit, 0);
  const totalSales = filteredSales.reduce((acc, s) => acc + s.quantity, 0);

  const buildInvoice = (sale: Sale): InvoiceData => {
    const recipe = recipes.find(r => r.id === sale.recipeId);
    const qty = Math.abs(sale.quantity) || 1;
    const revenue = Math.abs(sale.totalRevenue);
    const unitPrice = qty > 0 ? revenue / qty : revenue;
    const d = new Date(sale.timestamp);
    return {
      businessName: config?.name || 'Lume',
      businessAddress: config?.address,
      businessNIF: config?.nif,
      businessLogoUrl: config?.logoUrl,
      clientNIF: sale.clientNIF,
      invoiceNumber: sale.invoiceNumber || sale.id,
      date: d.toLocaleDateString('pt-BR'),
      time: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      items: [{
        name: recipe?.name || 'Produto',
        quantity: qty,
        unitPrice,
        totalPrice: revenue,
        vatRate: recipe?.vatRate,
      }],
      subtotal: revenue,
      total: revenue,
      paymentMethod: sale.paymentMethod,
      currency,
      symbol,
      docType: sale.docType || 'FT',
      originalInvoice: sale.originalInvoice,
      cancelReason: sale.cancelReason,
    };
  };

  const clearFilters = () => {
    setSearch('');
    setDateFrom('');
    setDateTo('');
  };

  const hasFilters = search || dateFrom || dateTo;

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold">Histórico de Faturas</h2>
        <p className="text-muted-foreground mt-1">Pesquise, reimprima e emita Notas de Crédito conforme a AGT.</p>
      </div>

      {/* AGT banner */}
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
          <Ban size={18} />
        </div>
        <div className="text-sm">
          <p className="font-semibold text-foreground">Como anular uma fatura (AGT)</p>
          <p className="text-muted-foreground mt-0.5">
            Segundo a legislação angolana, uma fatura emitida <strong>não pode ser apagada</strong>. Para a anular, clique no botão vermelho <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 font-mono text-xs"><Ban size={11}/> NC</span> na linha da fatura, indique o motivo e será emitida automaticamente uma <strong>Nota de Crédito</strong> com numeração própria (NC 000001…), reposição de stock e impressão para o cliente.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass p-4 rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto_auto] gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Pesquisar por nº de fatura, NIF ou produto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-secondary/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground whitespace-nowrap">De:</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground whitespace-nowrap">Até:</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2.5 bg-secondary/50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2.5 bg-secondary hover:bg-secondary/80 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
            >
              <X size={14} /> Limpar
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
              <DollarSign size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Faturamento {hasFilters ? 'Filtrado' : 'Total'}</span>
          </div>
          <p className="text-2xl font-bold">{symbol} {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>

        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
              <TrendingUp size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Lucro</span>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{symbol} {totalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>

        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center text-muted-foreground">
              <Receipt size={20} />
            </div>
            <span className="text-sm text-muted-foreground">Faturas</span>
          </div>
          <p className="text-2xl font-bold">{filteredSales.length}<span className="text-sm font-normal text-muted-foreground ml-2">({totalSales} un.)</span></p>
        </div>
      </div>

      {/* Sales List */}
      {filteredSales.length === 0 ? (
        <div className="glass rounded-[2rem] p-12 text-center">
          <History size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">{hasFilters ? 'Nenhuma fatura encontrada' : 'Nenhuma venda registrada'}</h3>
          <p className="text-muted-foreground">
            {hasFilters ? 'Ajuste os filtros para ver mais resultados.' : 'Registre sua primeira venda no Dashboard.'}
          </p>
        </div>
      ) : (
        <div className="glass rounded-[2rem] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase">Nº Fatura</th>
                  <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase">Produto</th>
                  <th className="text-center p-4 text-xs font-bold text-muted-foreground uppercase">Qtd</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Receita</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Lucro</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Data</th>
                  <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => {
                  const isNC = sale.docType === 'NC';
                  const isCanceled = !!sale.canceledByNC;
                  return (
                  <tr key={sale.id} className={`border-b border-border/50 hover:bg-secondary/30 transition-colors ${isCanceled ? 'opacity-60' : ''}`}>
                    <td className="p-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-mono text-xs px-2 py-1 rounded-md ${isNC ? 'bg-red-500/10 text-red-500 border border-red-500/30' : 'bg-secondary'}`}>
                          {sale.invoiceNumber || '—'}
                        </span>
                        {isNC && (
                          <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">NC</span>
                        )}
                        {isCanceled && (
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider line-through">Anulada</span>
                        )}
                      </div>
                      {sale.originalInvoice && (
                        <p className="text-[10px] text-muted-foreground mt-1">Ref: <span className="font-mono">{sale.originalInvoice}</span></p>
                      )}
                    </td>
                    <td className="p-4">
                      <p className="font-medium">{getRecipeName(sale.recipeId)}</p>
                      {sale.clientNIF && (
                        <p className="text-xs text-muted-foreground mt-0.5">NIF Cliente: <span className="font-mono">{sale.clientNIF}</span></p>
                      )}
                      {sale.cancelReason && (
                        <p className="text-xs text-red-500 mt-0.5">Motivo: {sale.cancelReason}</p>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <span className="bg-secondary px-3 py-1 rounded-full text-sm font-bold">
                        {sale.quantity}x
                      </span>
                    </td>
                    <td className={`p-4 text-right font-medium ${isNC ? 'text-red-500' : ''}`}>
                      {symbol} {sale.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className={`p-4 text-right font-bold ${sale.profit < 0 ? 'text-red-500' : 'text-emerald-400'}`}>
                      {symbol} {sale.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-right text-sm text-muted-foreground">
                      <span className="flex items-center justify-end gap-1">
                        <Calendar size={14} />
                        {formatDate(sale.timestamp)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => printInvoice(buildInvoice(sale))}
                          title="Imprimir"
                          className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all"
                        >
                          <Printer size={16} />
                        </button>
                        <button
                          onClick={() => downloadInvoicePDF(buildInvoice(sale))}
                          title="Baixar PDF"
                          className="p-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all"
                        >
                          <FileDown size={16} />
                        </button>
                        {onCancel && !isNC && !isCanceled && (
                          <button
                            onClick={() => {
                              const reason = window.prompt('Motivo da anulação (obrigatório — AGT):\nEx: Erro de faturação, devolução, engano no NIF...');
                              if (reason && reason.trim().length >= 3) {
                                onCancel(sale.id, reason.trim());
                              } else if (reason !== null) {
                                alert('É obrigatório indicar o motivo (mín. 3 caracteres).');
                              }
                            }}
                            title="Emitir Nota de Crédito (anular)"
                            className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-all"
                          >
                            <Ban size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(sale.id)}
                          title="Excluir do histórico"
                          className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesHistory;
