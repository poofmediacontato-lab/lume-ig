import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ShoppingBag, Printer } from 'lucide-react';
import { ShoppingItem, BusinessConfig } from '@/types';
import { CURRENCY_SYMBOLS } from '@/constants';
import lumeLogo from '@/assets/lume-logo.png';

interface VisualShoppingListProps {
  isOpen: boolean;
  onClose: () => void;
  shoppingList: ShoppingItem[];
  config: BusinessConfig;
}

// Supplier categories mapping
const SUPPLIER_CATEGORIES: Record<string, string[]> = {
  'Hortifruti': ['tomate', 'cebola', 'alho', 'limão', 'laranja', 'banana', 'maçã', 'alface', 'cenoura', 'batata', 'pimentão', 'coentro', 'salsa', 'cheiro verde', 'morango', 'abacate', 'manga', 'melancia', 'uva', 'kiwi', 'pepino', 'abobrinha', 'berinjela', 'beterraba', 'brócolis', 'couve', 'espinafre', 'repolho', 'abóbora'],
  'Açougue & Proteínas': ['carne', 'frango', 'peixe', 'camarão', 'bacon', 'linguiça', 'salsicha', 'hambúrguer', 'costela', 'filé', 'peito', 'coxa', 'asa', 'ovo', 'ovos'],
  'Laticínios': ['leite', 'queijo', 'manteiga', 'margarina', 'creme', 'iogurte', 'requeijão', 'nata', 'cream cheese', 'mussarela', 'parmesão', 'ricota', 'gorgonzola'],
  'Padaria & Confeitaria': ['farinha', 'açúcar', 'fermento', 'chocolate', 'cacau', 'essência', 'baunilha', 'canela', 'cravo', 'noz', 'amendoim', 'castanha', 'mel', 'pão', 'massa folhada', 'biscoito', 'bolacha'],
  'Bebidas': ['água', 'suco', 'refrigerante', 'cerveja', 'vinho', 'café', 'chá', 'leite de coco', 'energético'],
  'Mercearia': ['arroz', 'feijão', 'macarrão', 'óleo', 'azeite', 'vinagre', 'sal', 'pimenta', 'molho', 'extrato', 'catchup', 'ketchup', 'mostarda', 'maionese', 'tempero', 'colorau', 'cominho', 'orégano', 'tomilho', 'louro', 'curry', 'páprica', 'açafrão'],
  'Outros': [],
};

const categorizeItem = (itemName: string): string => {
  const lowerName = itemName.toLowerCase();
  for (const [category, keywords] of Object.entries(SUPPLIER_CATEGORIES)) {
    if (category === 'Outros') continue;
    if (keywords.some(keyword => lowerName.includes(keyword))) {
      return category;
    }
  }
  return 'Outros';
};

const VisualShoppingList: React.FC<VisualShoppingListProps> = ({
  isOpen,
  onClose,
  shoppingList,
  config,
}) => {
  const symbol = CURRENCY_SYMBOLS[config.currency];

  const groupedItems = shoppingList.reduce((acc, item) => {
    const category = categorizeItem(item.name);
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<string, ShoppingItem[]>);

  // Sort categories to ensure consistent order
  const orderedCategories = Object.keys(SUPPLIER_CATEGORIES).filter(
    cat => groupedItems[cat]?.length > 0
  );

  const totalItems = shoppingList.length;
  const checkedItems = shoppingList.filter(i => i.checked).length;
  const totalValue = shoppingList.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] overflow-y-auto"
        data-print-content
      >
        {/* Backdrop - Hidden on print */}
        <div className="absolute inset-0 bg-white no-print" onClick={onClose} />
        
        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="relative min-h-screen bg-white"
        >
          {/* Header - Simplified for print */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 no-print">
            <div className="flex items-center justify-between p-6 max-w-2xl mx-auto">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Lista de Compras
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                  {config.name} • {new Date().toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-400 text-black rounded-xl font-medium transition-all"
                >
                  <Printer size={18} />
                  Imprimir
                </button>
                <button
                  onClick={onClose}
                  className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Print-only Header */}
          <div className="hidden print:block print:px-8 print:pt-6 print:pb-4 print:border-b print:border-gray-300">
            <h1 className="text-2xl font-bold text-gray-900">
              Lista de Compras
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {config.name} • {new Date().toLocaleDateString('pt-BR')}
            </p>
          </div>

          {/* Summary */}
          <div className="max-w-2xl mx-auto px-6 py-4 border-b border-gray-100 print:border-gray-300 print:px-8">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-gray-900 print:text-xl">{totalItems}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Itens</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600 print:text-xl">{checkedItems}/{totalItems}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Comprados</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 print:text-xl">{symbol} {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Estimado</p>
              </div>
            </div>
          </div>

          {/* Shopping List by Category */}
          <div className="max-w-2xl mx-auto px-6 py-6 space-y-8 print:px-8 print:py-4 print:space-y-6">
            {shoppingList.length === 0 ? (
              <div className="text-center py-16 no-print">
                <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-600">Lista vazia</h3>
                <p className="text-gray-400">Adicione itens à lista de compras.</p>
              </div>
            ) : (
              orderedCategories.map((category, catIdx) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: catIdx * 0.05 }}
                  className="space-y-3 print:space-y-2 print:break-inside-avoid"
                >
                  {/* Category Header */}
                  <div className="flex items-center gap-3 pb-2 border-b-2 border-gray-200">
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                      {category}
                    </h2>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full print:bg-gray-200">
                      {groupedItems[category].length}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="space-y-2 print:space-y-1">
                    {groupedItems[category].map((item, idx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.02 }}
                        className={`flex items-center gap-3 p-3 print:p-2 rounded-xl print:rounded-lg border transition-all ${
                          item.checked
                            ? 'bg-green-50 border-green-200'
                            : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {/* Custom Checkbox */}
                        <div
                          className={`w-6 h-6 print:w-5 print:h-5 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                            item.checked
                              ? 'bg-green-500 border-green-500'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {item.checked && <Check size={14} className="text-white print:w-3 print:h-3" strokeWidth={3} />}
                        </div>

                        {/* Item Details */}
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium print:text-sm ${item.checked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                            {item.name}
                          </p>
                        </div>

                        {/* Quantity & Price */}
                        <div className="text-right flex-shrink-0">
                          <p className={`text-sm print:text-xs font-bold ${item.checked ? 'text-gray-400' : 'text-gray-700'}`}>
                            {item.quantity} {item.unit}
                          </p>
                          <p className={`text-xs ${item.checked ? 'text-gray-400' : 'text-gray-500'}`}>
                            {symbol} {(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Footer - Screen only */}
          <div className="text-center py-6 border-t border-gray-200 mt-8 no-print">
            <p className="text-gray-400 text-xs">
              Gerado por <span className="font-semibold text-amber-500">Lume</span>
            </p>
          </div>

          {/* Print-only Footer with Lume Logo */}
          <div className="hidden print:block print-footer-logo">
            <img src={lumeLogo} alt="Lume" className="h-8 opacity-40" />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VisualShoppingList;