import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Recipe, BusinessConfig } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus, X, Minus, Search, Users, Hash, ChefHat,
  Receipt, CreditCard, Banknote, ArrowLeft, Trash2,
  UtensilsCrossed, Clock, CheckCircle2, AlertCircle,
  LayoutGrid, Settings2, Printer, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { printInvoice, downloadInvoicePDF, generateInvoiceNumber, type InvoiceData } from '@/lib/invoice';

interface RestaurantTable {
  id: string;
  number: number;
  name: string | null;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'billing';
}

interface Order {
  id: string;
  table_id: string | null;
  status: 'open' | 'closed' | 'cancelled';
  notes: string | null;
  subtotal: number;
  total: number;
  total_cost: number;
  payment_method: string | null;
  created_at: string;
}

interface OrderItem {
  id: string;
  order_id: string;
  recipe_id: string;
  recipe_name: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  total_price: number;
  notes: string | null;
  status: 'pending' | 'preparing' | 'served' | 'cancelled';
  created_at: string;
}

interface Props {
  recipes: Recipe[];
  currency: string;
  config: BusinessConfig;
  onConfirmSale: (recipeId: string, quantity: number, extras?: { clientNIF?: string; paymentMethod?: string; invoiceNumber?: string }) => void;
}

const RestaurantPOS: React.FC<Props> = ({ recipes, currency, config, onConfirmSale }) => {
  const { toast } = useToast();
  const symbol = currency === 'BRL' ? 'R$' : currency === 'AOA' ? 'Kz' : 'MT';

  // State
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // UI State
  const [view, setView] = useState<'tables' | 'order'>('tables');
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddTable, setShowAddTable] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showManageTables, setShowManageTables] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableName, setNewTableName] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState('4');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [clientNIF, setClientNIF] = useState('');
  const [showInvoiceActions, setShowInvoiceActions] = useState(false);
  const [lastInvoiceData, setLastInvoiceData] = useState<InvoiceData | null>(null);

  // Load data
  const loadData = useCallback(async () => {
    try {
      const [tablesRes, ordersRes] = await Promise.all([
        supabase.from('restaurant_tables').select('*').order('number'),
        supabase.from('orders').select('*').eq('status', 'open'),
      ]);

      if (tablesRes.data) setTables(tablesRes.data as RestaurantTable[]);
      if (ordersRes.data) {
        setOrders(ordersRes.data as Order[]);
        // Load items for all open orders
        const orderIds = (ordersRes.data as Order[]).map(o => o.id);
        if (orderIds.length > 0) {
          const itemsRes = await supabase
            .from('order_items')
            .select('*')
            .in('order_id', orderIds)
            .neq('status', 'cancelled')
            .order('created_at');
          if (itemsRes.data) setOrderItems(itemsRes.data as OrderItem[]);
        }
      }
    } catch (err) {
      console.error('Error loading POS data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // Table management
  const addTable = async () => {
    const num = parseInt(newTableNumber);
    if (!num || num < 1) return;

    const { data, error } = await supabase.from('restaurant_tables').insert({
      number: num,
      name: newTableName || null,
      capacity: parseInt(newTableCapacity) || 4,
      user_id: (await supabase.auth.getUser()).data.user?.id,
    }).select().single();

    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
      return;
    }

    setTables(prev => [...prev, data as RestaurantTable].sort((a, b) => a.number - b.number));
    setNewTableNumber('');
    setNewTableName('');
    setNewTableCapacity('4');
    setShowAddTable(false);
    toast({ title: 'Mesa criada!', description: `Mesa ${num} adicionada.` });
  };

  const deleteTable = async (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    if (table?.status === 'occupied') {
      toast({ title: 'Erro', description: 'Não é possível excluir mesa ocupada.', variant: 'destructive' });
      return;
    }
    await supabase.from('restaurant_tables').delete().eq('id', tableId);
    setTables(prev => prev.filter(t => t.id !== tableId));
    toast({ title: 'Mesa removida' });
  };

  // Open table / create order
  const openTable = async (table: RestaurantTable) => {
    setSelectedTable(table);

    // Check for existing open order
    const existingOrder = orders.find(o => o.table_id === table.id && o.status === 'open');
    if (existingOrder) {
      setActiveOrder(existingOrder);
      setView('order');
      return;
    }

    if (table.status !== 'available') {
      setView('order');
      return;
    }

    // Create new order
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { data, error } = await supabase.from('orders').insert({
      table_id: table.id,
      user_id: userId,
      status: 'open',
    }).select().single();

    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
      return;
    }

    // Update table status
    await supabase.from('restaurant_tables').update({ status: 'occupied' }).eq('id', table.id);
    setTables(prev => prev.map(t => t.id === table.id ? { ...t, status: 'occupied' as const } : t));

    const newOrder = data as Order;
    setOrders(prev => [...prev, newOrder]);
    setActiveOrder(newOrder);
    setView('order');
  };

  // Add item to order
  const addItemToOrder = async (recipe: Recipe) => {
    if (!activeOrder) return;

    const sellingPrice = recipe.customPrice || recipe.suggestedPrice || 0;
    const costPerUnit = (recipe.totalCost || 0);

    // Check if item already exists in order
    const existingItem = orderItems.find(
      i => i.order_id === activeOrder.id && i.recipe_id === recipe.id && i.status !== 'cancelled'
    );

    if (existingItem) {
      const newQty = existingItem.quantity + 1;
      const newTotal = sellingPrice * newQty;
      await supabase.from('order_items').update({
        quantity: newQty,
        total_price: newTotal,
      }).eq('id', existingItem.id);

      setOrderItems(prev => prev.map(i =>
        i.id === existingItem.id ? { ...i, quantity: newQty, total_price: newTotal } : i
      ));
    } else {
      const { data, error } = await supabase.from('order_items').insert({
        order_id: activeOrder.id,
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        quantity: 1,
        unit_price: sellingPrice,
        unit_cost: costPerUnit,
        total_price: sellingPrice,
      }).select().single();

      if (error) {
        toast({ title: 'Erro', description: error.message, variant: 'destructive' });
        return;
      }
      setOrderItems(prev => [...prev, data as OrderItem]);
    }

    // Update order totals
    await updateOrderTotals(activeOrder.id);
  };

  const removeItemFromOrder = async (itemId: string) => {
    await supabase.from('order_items').delete().eq('id', itemId);
    setOrderItems(prev => prev.filter(i => i.id !== itemId));
    if (activeOrder) await updateOrderTotals(activeOrder.id);
  };

  const updateItemQuantity = async (itemId: string, delta: number) => {
    const item = orderItems.find(i => i.id === itemId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty < 1) {
      await removeItemFromOrder(itemId);
      return;
    }

    const newTotal = item.unit_price * newQty;
    await supabase.from('order_items').update({ quantity: newQty, total_price: newTotal }).eq('id', itemId);
    setOrderItems(prev => prev.map(i =>
      i.id === itemId ? { ...i, quantity: newQty, total_price: newTotal } : i
    ));
    if (activeOrder) await updateOrderTotals(activeOrder.id);
  };

  const updateOrderTotals = async (orderId: string) => {
    const items = orderItems.filter(i => i.order_id === orderId && i.status !== 'cancelled');
    // Recalculate from current state + any pending changes
    setTimeout(async () => {
      const currentItems = orderItems.filter(i => i.order_id === orderId && i.status !== 'cancelled');
      const subtotal = currentItems.reduce((sum, i) => sum + i.total_price, 0);
      const totalCost = currentItems.reduce((sum, i) => sum + (i.unit_cost * i.quantity), 0);

      await supabase.from('orders').update({ subtotal, total: subtotal, total_cost: totalCost }).eq('id', orderId);
      setOrders(prev => prev.map(o =>
        o.id === orderId ? { ...o, subtotal, total: subtotal, total_cost: totalCost } : o
      ));
      if (activeOrder?.id === orderId) {
        setActiveOrder(prev => prev ? { ...prev, subtotal, total: subtotal, total_cost: totalCost } : prev);
      }
    }, 100);
  };

  // Print preview check (consulta da mesa) — does NOT close order
  const printPreviewCheck = () => {
    if (!activeOrder || !selectedTable) return;
    const items = orderItems.filter(i => i.order_id === activeOrder.id && i.status !== 'cancelled');
    if (items.length === 0) {
      toast({ title: 'Pedido vazio', description: 'Adicione itens primeiro.', variant: 'destructive' });
      return;
    }
    const now = new Date();
    const subtotal = items.reduce((s, i) => s + i.total_price, 0);
    const previewData: InvoiceData = {
      businessName: config.name || 'Lume',
      businessAddress: config.address || undefined,
      businessNIF: config.nif || undefined,
      businessLogoUrl: config.logoUrl || undefined,
      invoiceNumber: `CONS-${Date.now().toString().slice(-6)}`,
      date: now.toLocaleDateString('pt-AO'),
      time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
      tableNumber: selectedTable.number,
      tableName: selectedTable.name || undefined,
      items: items.map(i => {
        const recipe = recipes.find(r => r.id === i.recipe_id);
        return {
          name: i.recipe_name,
          quantity: i.quantity,
          unitPrice: i.unit_price,
          totalPrice: i.total_price,
          vatRate: recipe?.vatRate,
        };
      }),
      subtotal,
      total: subtotal,
      currency: config.currency,
      symbol,
      isPreview: true,
    };
    printInvoice(previewData);
    toast({ title: 'Consulta enviada', description: `Mesa ${selectedTable.number} — pré-conta para o cliente.` });
  };

  // Close order (checkout)
  const closeOrder = async () => {
    if (!activeOrder || !selectedTable) return;

    const items = orderItems.filter(i => i.order_id === activeOrder.id && i.status !== 'cancelled');
    if (items.length === 0) {
      toast({ title: 'Pedido vazio', description: 'Adicione itens antes de fechar.', variant: 'destructive' });
      return;
    }

    // Build invoice data before cleaning up state
    const now = new Date();
    const invoiceData: InvoiceData = {
      businessName: config.name || 'Lume',
      businessAddress: config.address || undefined,
      businessNIF: config.nif || undefined,
      businessLogoUrl: config.logoUrl || undefined,
      invoiceNumber: generateInvoiceNumber(),
      date: now.toLocaleDateString('pt-AO'),
      time: now.toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' }),
      tableNumber: selectedTable.number,
      tableName: selectedTable.name || undefined,
      items: items.map(i => {
        const recipe = recipes.find(r => r.id === i.recipe_id);
        return {
          name: i.recipe_name,
          quantity: i.quantity,
          unitPrice: i.unit_price,
          totalPrice: i.total_price,
          vatRate: recipe?.vatRate,
        };
      }),
      subtotal: items.reduce((s, i) => s + i.total_price, 0),
      total: items.reduce((s, i) => s + i.total_price, 0),
      paymentMethod,
      clientNIF: clientNIF || undefined,
      currency: config.currency,
      symbol,
    };

    // Register sales for each item (for inventory deduction)
    for (const item of items) {
      onConfirmSale(item.recipe_id, item.quantity, {
        clientNIF: clientNIF || undefined,
        paymentMethod,
        invoiceNumber: invoiceData.invoiceNumber,
      });
    }

    // Close order
    await supabase.from('orders').update({
      status: 'closed',
      payment_method: paymentMethod,
      closed_at: new Date().toISOString(),
    }).eq('id', activeOrder.id);

    // Free table
    await supabase.from('restaurant_tables').update({ status: 'available' }).eq('id', selectedTable.id);

    const subtotal = items.reduce((s, i) => s + i.total_price, 0);
    const totalCost = items.reduce((s, i) => s + (i.unit_cost * i.quantity), 0);
    const profit = subtotal - totalCost;

    toast({
      title: `Mesa ${selectedTable.number} fechada!`,
      description: `Total: ${symbol} ${subtotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} | Lucro: ${symbol} ${profit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    });

    // Clean up state
    setTables(prev => prev.map(t => t.id === selectedTable.id ? { ...t, status: 'available' as const } : t));
    setOrders(prev => prev.filter(o => o.id !== activeOrder.id));
    setOrderItems(prev => prev.filter(i => i.order_id !== activeOrder.id));
    setActiveOrder(null);
    setSelectedTable(null);
    setShowCheckout(false);
    setView('tables');
    setClientNIF('');

    // Show invoice actions
    setLastInvoiceData(invoiceData);
    setShowInvoiceActions(true);
  };

  // Cancel order
  const cancelOrder = async () => {
    if (!activeOrder || !selectedTable) return;

    await supabase.from('orders').update({ status: 'cancelled' }).eq('id', activeOrder.id);
    await supabase.from('restaurant_tables').update({ status: 'available' }).eq('id', selectedTable.id);

    setTables(prev => prev.map(t => t.id === selectedTable.id ? { ...t, status: 'available' as const } : t));
    setOrders(prev => prev.filter(o => o.id !== activeOrder.id));
    setOrderItems(prev => prev.filter(i => i.order_id !== activeOrder.id));
    setActiveOrder(null);
    setSelectedTable(null);
    setView('tables');

    toast({ title: 'Pedido cancelado', description: `Mesa ${selectedTable.number} liberada.` });
  };

  // Derived data
  const currentItems = activeOrder
    ? orderItems.filter(i => i.order_id === activeOrder.id && i.status !== 'cancelled')
    : [];

  const categories = [...new Set(recipes.map(r => r.category).filter(Boolean))];
  const filteredRecipes = recipes.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const getTableOrderTotal = (tableId: string) => {
    const order = orders.find(o => o.table_id === tableId && o.status === 'open');
    if (!order) return 0;
    return orderItems
      .filter(i => i.order_id === order.id && i.status !== 'cancelled')
      .reduce((s, i) => s + i.total_price, 0);
  };

  const getTableItemCount = (tableId: string) => {
    const order = orders.find(o => o.table_id === tableId && o.status === 'open');
    if (!order) return 0;
    return orderItems
      .filter(i => i.order_id === order.id && i.status !== 'cancelled')
      .reduce((s, i) => s + i.quantity, 0);
  };

  const statusColors: Record<string, string> = {
    available: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    occupied: 'bg-primary/15 text-primary border-primary/30',
    reserved: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    billing: 'bg-purple-500/15 text-purple-700 border-purple-500/30',
  };

  const statusLabels: Record<string, string> = {
    available: 'Livre',
    occupied: 'Ocupada',
    reserved: 'Reservada',
    billing: 'Fechando',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // ===== ORDER VIEW =====
  if (view === 'order' && selectedTable) {
    return (
      <div className="h-[calc(100vh-12rem)] flex flex-col lg:flex-row gap-4">
        {/* Menu Panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" onClick={() => { setView('tables'); setSelectedTable(null); setActiveOrder(null); }}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h2 className="font-display text-xl font-bold leading-tight text-foreground">
                Mesa {selectedTable.number}
                {selectedTable.name && <span className="text-muted-foreground font-normal ml-1">({selectedTable.name})</span>}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                {activeOrder ? `Pedido aberto às ${new Date(activeOrder.created_at).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}` : 'Sem pedido'}
              </p>
            </div>
          </div>

          {/* Search + Categories */}
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar item..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="h-10 pl-9 text-sm font-medium placeholder:font-normal"
              />
            </div>
          </div>

          <div className="flex gap-1.5 mb-3 flex-wrap">
            <button
              onClick={() => setCategoryFilter('all')}
               className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                categoryFilter === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  categoryFilter === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <ScrollArea className="flex-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {filteredRecipes.map(recipe => {
                const price = recipe.customPrice || recipe.suggestedPrice || 0;
                return (
                  <motion.button
                    key={recipe.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => addItemToOrder(recipe)}
                    className="bg-card border border-border rounded-lg p-3 text-left hover:border-primary/50 hover:shadow-md transition-all group"
                  >
                    {recipe.imageUrl && (
                      <div className="w-full aspect-square rounded-lg mb-2 overflow-hidden bg-muted">
                        <img src={recipe.imageUrl} alt={recipe.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <p className="line-clamp-2 min-h-9 text-sm font-bold leading-[1.3] text-foreground">{recipe.name}</p>
                    <p className="mt-1 truncate text-[11px] font-semibold text-muted-foreground">{recipe.category}</p>
                    <p className="mt-1 text-[15px] font-extrabold tabular-nums text-primary">{symbol} {price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                  </motion.button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Order Panel / Comanda */}
        <div className="w-full lg:w-80 xl:w-96 bg-card border border-border rounded-2xl flex flex-col overflow-hidden shadow-lg">
          <div className="p-4 border-b border-border bg-accent/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                <span className="font-display text-base font-bold text-foreground">Comanda</span>
              </div>
              <Badge variant="outline" className="text-xs">
                {currentItems.reduce((s, i) => s + i.quantity, 0)} itens
              </Badge>
            </div>
          </div>

          <ScrollArea className="flex-1 p-3">
            {currentItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <UtensilsCrossed className="h-10 w-10 mb-2 opacity-30" />
                <p className="text-sm">Toque nos itens para adicionar</p>
              </div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {currentItems.map(item => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex items-center gap-2 bg-background rounded-xl p-2.5 border border-border"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-bold leading-snug text-foreground">{item.recipe_name}</p>
                        <p className="text-xs font-medium tabular-nums text-muted-foreground">
                          {symbol} {item.unit_price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} × {item.quantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateItemQuantity(item.id, -1)}
                          className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-colors"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-foreground">{item.quantity}</span>
                        <button
                          onClick={() => updateItemQuantity(item.id, 1)}
                          className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="w-20 text-right text-sm font-extrabold tabular-nums text-foreground">
                        {symbol} {item.total_price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </ScrollArea>

          {/* Totals + Actions */}
          <div className="p-4 border-t border-border space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold text-foreground">
                  {symbol} {currentItems.reduce((s, i) => s + i.total_price, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Custo</span>
                <span className="text-muted-foreground">
                  {symbol} {currentItems.reduce((s, i) => s + (i.unit_cost * i.quantity), 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-border pt-2 mt-2">
                <span className="text-foreground">Lucro Estimado</span>
                <span className="tabular-nums text-emerald-600">
                  {symbol} {(
                    currentItems.reduce((s, i) => s + i.total_price, 0) -
                    currentItems.reduce((s, i) => s + (i.unit_cost * i.quantity), 0)
                  ).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={cancelOrder}
              >
                Cancelar
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-primary/40 text-primary hover:bg-primary/10"
                onClick={printPreviewCheck}
                disabled={currentItems.length === 0}
                title="Imprimir consulta da mesa para o cliente"
              >
                <FileText className="h-4 w-4 mr-1" />
                Pré-Conta
              </Button>
              <Button
                size="sm"
                className="flex-[2] bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                onClick={() => setShowCheckout(true)}
                disabled={currentItems.length === 0}
              >
                <CreditCard className="h-4 w-4 mr-1" />
                Fechar Conta
              </Button>
            </div>
          </div>
        </div>

        {/* Checkout Dialog */}
        <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" />
                Fechar Mesa {selectedTable.number}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="bg-accent/10 rounded-xl p-4 space-y-2">
                {currentItems.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.quantity}× {item.recipe_name}</span>
                    <span className="font-medium">{symbol} {item.total_price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 mt-2 flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">
                    {symbol} {currentItems.reduce((s, i) => s + i.total_price, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Método de Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'cash', label: 'Dinheiro', icon: Banknote },
                    { value: 'card', label: 'Cartão', icon: CreditCard },
                    { value: 'transfer', label: 'Transferência', icon: Receipt },
                  ].map(method => (
                    <button
                      key={method.value}
                      onClick={() => setPaymentMethod(method.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                        paymentMethod === method.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      <method.icon className="h-5 w-5" />
                      <span className="text-xs font-medium">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">NIF do Cliente (opcional)</label>
                <Input
                  placeholder="Ex: 5417865432"
                  value={clientNIF}
                  onChange={(e) => setClientNIF(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCheckout(false)}>Voltar</Button>
              <Button onClick={closeOrder} className="bg-primary text-primary-foreground font-bold">
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Confirmar Pagamento
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ===== TABLES VIEW =====
  return (
    <>
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold leading-tight text-foreground flex items-center gap-2">
            <LayoutGrid className="h-6 w-6 text-primary" />
            Mapa de Mesas
          </h2>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            {tables.filter(t => t.status === 'occupied').length} ocupada(s) · {tables.filter(t => t.status === 'available').length} livre(s)
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowManageTables(true)}>
            <Settings2 className="h-4 w-4 mr-1" />
            Gerir
          </Button>
          <Button size="sm" onClick={() => setShowAddTable(true)} className="bg-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" />
            Nova Mesa
          </Button>
        </div>
      </div>

      {/* Tables Grid */}
      {tables.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <UtensilsCrossed className="h-16 w-16 mb-4 opacity-20" />
          <p className="text-lg font-medium mb-1">Nenhuma mesa cadastrada</p>
          <p className="text-sm mb-4">Adicione mesas para começar a operar</p>
          <Button onClick={() => setShowAddTable(true)} className="bg-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" />
            Criar Primeira Mesa
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {tables.map(table => {
            const total = getTableOrderTotal(table.id);
            const itemCount = getTableItemCount(table.id);

            return (
              <motion.button
                key={table.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openTable(table)}
                className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                  table.status === 'occupied'
                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                    : table.status === 'reserved'
                    ? 'border-blue-500/50 bg-blue-500/5'
                    : 'border-border bg-card hover:border-primary/30 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="font-display text-2xl font-extrabold tabular-nums text-foreground">{table.number}</span>
                  <Badge variant="outline" className={`text-[10px] px-1.5 ${statusColors[table.status]}`}>
                    {statusLabels[table.status]}
                  </Badge>
                </div>

                {table.name && (
                  <p className="text-xs text-muted-foreground truncate mb-1">{table.name}</p>
                )}

                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Users className="h-3 w-3" />
                  <span>{table.capacity}</span>
                </div>

                {table.status === 'occupied' && (
                  <div className="border-t border-border pt-2 mt-1">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">{itemCount} itens</span>
                      <span className="text-sm font-extrabold tabular-nums text-primary">{symbol} {total.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Add Table Dialog */}
      <Dialog open={showAddTable} onOpenChange={setShowAddTable}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nova Mesa</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <label className="text-sm font-medium text-foreground">Número *</label>
              <Input
                type="number"
                placeholder="Ex: 1"
                value={newTableNumber}
                onChange={e => setNewTableNumber(e.target.value)}
                min={1}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Nome (opcional)</label>
              <Input
                placeholder="Ex: Varanda, VIP"
                value={newTableName}
                onChange={e => setNewTableName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Capacidade</label>
              <Input
                type="number"
                value={newTableCapacity}
                onChange={e => setNewTableCapacity(e.target.value)}
                min={1}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddTable(false)}>Cancelar</Button>
            <Button onClick={addTable} className="bg-primary text-primary-foreground">Criar Mesa</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Tables Dialog */}
      <Dialog open={showManageTables} onOpenChange={setShowManageTables}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Gerir Mesas</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-80">
            <div className="space-y-2">
              {tables.map(table => (
                <div key={table.id} className="flex items-center justify-between p-3 rounded-xl bg-background border border-border">
                  <div>
                    <span className="font-bold text-foreground">Mesa {table.number}</span>
                    {table.name && <span className="text-sm text-muted-foreground ml-1">({table.name})</span>}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" /> {table.capacity} lugares
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-xs ${statusColors[table.status]}`}>
                      {statusLabels[table.status]}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      onClick={() => deleteTable(table.id)}
                      disabled={table.status === 'occupied'}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>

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
    </>
  );
};

export default RestaurantPOS;
