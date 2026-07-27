import React from 'react';
import { Users, Plus, Trash2, ArrowUpCircle, ArrowDownCircle, Wallet, Search, Printer } from 'lucide-react';
import { CURRENCY_SYMBOLS } from '@/constants';
import { useToast } from '@/hooks/use-toast';

export interface CreditEntry {
  id: string;
  type: 'advance' | 'charge' | 'payment'; // advance = cliente deposita; charge = consumo; payment = cliente paga dívida
  amount: number;
  note?: string;
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  nif?: string;
  entries: CreditEntry[];
}

interface Props {
  currency: string;
}

const STORAGE_KEY = 'lume_credits';

const loadCustomers = (): Customer[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const CustomerCredit: React.FC<Props> = ({ currency }) => {
  const symbol = CURRENCY_SYMBOLS[currency] || '';
  const { toast } = useToast();
  const [customers, setCustomers] = React.useState<Customer[]>(loadCustomers);
  const [search, setSearch] = React.useState('');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [showNew, setShowNew] = React.useState(false);
  const [form, setForm] = React.useState({ name: '', phone: '', nif: '' });
  const [entryForm, setEntryForm] = React.useState<{ type: CreditEntry['type']; amount: string; note: string }>({
    type: 'advance', amount: '', note: '',
  });

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
      window.dispatchEvent(new CustomEvent('lume:data-updated'));
    } catch {}
  }, [customers]);


  const balance = (c: Customer) =>
    c.entries.reduce((s, e) => {
      if (e.type === 'advance' || e.type === 'payment') return s + e.amount;
      return s - e.amount;
    }, 0);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search) ||
    (c.nif || '').includes(search)
  );

  const selected = customers.find(c => c.id === selectedId) || null;

  const addCustomer = () => {
    if (!form.name.trim()) {
      toast({ title: 'Nome obrigatório', variant: 'destructive' });
      return;
    }
    const c: Customer = {
      id: 'cust-' + Date.now(),
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      nif: form.nif.trim() || undefined,
      entries: [],
    };
    setCustomers(prev => [c, ...prev]);
    setForm({ name: '', phone: '', nif: '' });
    setShowNew(false);
    setSelectedId(c.id);
  };

  const addEntry = () => {
    if (!selected) return;
    const amount = parseFloat(entryForm.amount);
    if (!amount || amount <= 0) {
      toast({ title: 'Valor inválido', variant: 'destructive' });
      return;
    }
    const entry: CreditEntry = {
      id: 'e-' + Date.now(),
      type: entryForm.type,
      amount,
      note: entryForm.note.trim() || undefined,
      timestamp: new Date().toISOString(),
    };
    setCustomers(prev => prev.map(c =>
      c.id === selected.id ? { ...c, entries: [entry, ...c.entries] } : c
    ));
    setEntryForm({ type: 'advance', amount: '', note: '' });
    toast({ title: 'Movimento registrado' });
  };

  const deleteEntry = (entryId: string) => {
    if (!selected) return;
    setCustomers(prev => prev.map(c =>
      c.id === selected.id ? { ...c, entries: c.entries.filter(e => e.id !== entryId) } : c
    ));
  };

  const deleteCustomer = (id: string) => {
    if (!confirm('Remover este cliente e todo o seu histórico?')) return;
    setCustomers(prev => prev.filter(c => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const totalCredit = customers.reduce((s, c) => {
    const b = balance(c);
    return s + (b > 0 ? b : 0);
  }, 0);
  const totalDebt = customers.reduce((s, c) => {
    const b = balance(c);
    return s + (b < 0 ? -b : 0);
  }, 0);

  const typeLabel: Record<CreditEntry['type'], string> = {
    advance: 'Adiantamento',
    charge: 'Consumo',
    payment: 'Pagamento',
  };

  return (
    <div className="space-y-6" data-print-content>
      <div className="flex items-center justify-between flex-wrap gap-3 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Wallet size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Crédito de Clientes</h2>
            <p className="text-sm text-muted-foreground">Adiantamentos, consumos e pagamentos por cliente</p>
          </div>
        </div>
        <div className="flex gap-2 no-print">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold shadow-md shadow-primary/20 hover:opacity-90 transition"
          >
            <Printer size={18} /> Imprimir
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-semibold shadow-md shadow-primary/20 hover:opacity-90 transition"
          >
            <Plus size={18} /> Novo Cliente
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 border border-border">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Total em Crédito</div>
          <div className="text-2xl font-bold text-emerald-600">{symbol} {totalCredit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-xs text-muted-foreground mt-1">Saldo positivo dos clientes</div>
        </div>
        <div className="glass rounded-2xl p-5 border border-border">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Total em Dívida</div>
          <div className="text-2xl font-bold text-destructive">{symbol} {totalDebt.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-xs text-muted-foreground mt-1">A receber dos clientes</div>
        </div>
        <div className="glass rounded-2xl p-5 border border-border">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Clientes</div>
          <div className="text-2xl font-bold">{customers.length}</div>
          <div className="text-xs text-muted-foreground mt-1">Cadastrados</div>
        </div>
      </div>

      {showNew && (
        <div className="glass rounded-2xl p-5 border border-border">
          <h3 className="font-bold mb-3">Novo Cliente</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input className="px-3 py-2 rounded-xl bg-background border border-border" placeholder="Nome *"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input className="px-3 py-2 rounded-xl bg-background border border-border" placeholder="Telefone"
              value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input className="px-3 py-2 rounded-xl bg-background border border-border" placeholder="NIF"
              value={form.nif} onChange={e => setForm({ ...form, nif: e.target.value })} />
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={addCustomer} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold">Salvar</button>
            <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-xl bg-secondary">Cancelar</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-4 border border-border lg:col-span-1">
          <div className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar cliente..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-background border border-border text-sm" />
          </div>
          {filtered.length === 0 ? (
            <div className="text-center text-sm text-muted-foreground py-8">
              <Users className="mx-auto mb-2 opacity-40" />
              Nenhum cliente ainda.
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {filtered.map(c => {
                const b = balance(c);
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      selectedId === c.id ? 'bg-primary/10 border-primary' : 'bg-secondary/40 border-border hover:bg-secondary'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{c.name}</div>
                        {c.phone && <div className="text-xs text-muted-foreground truncate">{c.phone}</div>}
                      </div>
                      <div className={`text-sm font-bold whitespace-nowrap ${
                        b > 0 ? 'text-emerald-600' : b < 0 ? 'text-destructive' : 'text-muted-foreground'
                      }`}>
                        {symbol} {b.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {!selected ? (
            <div className="glass rounded-2xl p-10 border border-border text-center text-muted-foreground">
              Selecione um cliente para ver e movimentar o saldo.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="glass rounded-2xl p-5 border border-border">
                <div className="flex justify-between items-start gap-3 flex-wrap">
                  <div>
                    <h3 className="text-xl font-bold">{selected.name}</h3>
                    <div className="text-xs text-muted-foreground">
                      {[selected.phone, selected.nif].filter(Boolean).join(' · ') || 'Sem contactos'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs uppercase text-muted-foreground">Saldo Atual</div>
                    <div className={`text-2xl font-bold ${
                      balance(selected) > 0 ? 'text-emerald-600' : balance(selected) < 0 ? 'text-destructive' : ''
                    }`}>
                      {symbol} {balance(selected).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button onClick={() => deleteCustomer(selected.id)}
                    className="text-xs text-destructive hover:underline flex items-center gap-1">
                    <Trash2 size={12} /> Remover cliente
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl p-5 border border-border">
                <h4 className="font-bold mb-3">Novo Movimento</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                  <select value={entryForm.type}
                    onChange={e => setEntryForm({ ...entryForm, type: e.target.value as CreditEntry['type'] })}
                    className="px-3 py-2 rounded-xl bg-background border border-border">
                    <option value="advance">Adiantamento (+)</option>
                    <option value="payment">Pagamento dívida (+)</option>
                    <option value="charge">Consumo (-)</option>
                  </select>
                  <input type="number" step="0.01" placeholder="Valor" value={entryForm.amount}
                    onChange={e => setEntryForm({ ...entryForm, amount: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-background border border-border" />
                  <input placeholder="Observação" value={entryForm.note}
                    onChange={e => setEntryForm({ ...entryForm, note: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-background border border-border md:col-span-1" />
                  <button onClick={addEntry}
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold">
                    Registrar
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl p-5 border border-border">
                <h4 className="font-bold mb-3">Histórico</h4>
                {selected.entries.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">Sem movimentos.</p>
                ) : (
                  <div className="space-y-2">
                    {selected.entries.map(e => {
                      const positive = e.type !== 'charge';
                      return (
                        <div key={e.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/40 border border-border">
                          <div className="flex items-center gap-3 min-w-0">
                            {positive
                              ? <ArrowUpCircle size={20} className="text-emerald-600 shrink-0" />
                              : <ArrowDownCircle size={20} className="text-destructive shrink-0" />}
                            <div className="min-w-0">
                              <div className="font-medium text-sm">{typeLabel[e.type]}</div>
                              <div className="text-xs text-muted-foreground truncate">
                                {new Date(e.timestamp).toLocaleString('pt-BR')}
                                {e.note ? ` · ${e.note}` : ''}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`font-bold ${positive ? 'text-emerald-600' : 'text-destructive'}`}>
                              {positive ? '+' : '-'}{symbol} {e.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <button onClick={() => deleteEntry(e.id)}
                              className="text-muted-foreground hover:text-destructive">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerCredit;
