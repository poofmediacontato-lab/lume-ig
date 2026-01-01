import React from 'react';
import { Tag, Calendar, Clock, Copy, Check } from 'lucide-react';
import { Recipe } from '@/types';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface LabelCalculatorProps {
  recipes: Recipe[];
}

const LabelCalculator: React.FC<LabelCalculatorProps> = ({ recipes }) => {
  const [selectedRecipe, setSelectedRecipe] = React.useState('');
  const [productionDate, setProductionDate] = React.useState(format(new Date(), 'yyyy-MM-dd'));
  const [labelData, setLabelData] = React.useState<{
    name: string;
    production: string;
    expiry: string;
    validity: number;
  } | null>(null);
  const [copied, setCopied] = React.useState(false);

  const generateLabel = () => {
    const recipe = recipes.find(r => r.id === selectedRecipe);
    if (!recipe) return;

    const prodDate = new Date(productionDate + 'T00:00:00');
    const expiryDate = addDays(prodDate, recipe.validity);

    setLabelData({
      name: recipe.name,
      production: format(prodDate, "dd/MM/yyyy", { locale: ptBR }),
      expiry: format(expiryDate, "dd/MM/yyyy", { locale: ptBR }),
      validity: recipe.validity,
    });
  };

  const copyToClipboard = () => {
    if (!labelData) return;
    
    const text = `${labelData.name}\nProdução: ${labelData.production}\nValidade: ${labelData.expiry}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Form */}
      <div className="glass rounded-2xl p-4">
        <h3 className="font-bold mb-3 flex items-center gap-2">
          <Tag size={18} className="text-primary" />
          Gerar Dados para Etiqueta
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            className="bg-secondary border border-border rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary/50"
            value={selectedRecipe}
            onChange={(e) => setSelectedRecipe(e.target.value)}
          >
            <option value="">Selecione uma receita...</option>
            {recipes.map(r => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.validity} dias)
              </option>
            ))}
          </select>
          
          <div className="relative">
            <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="date"
              className="w-full bg-secondary border border-border rounded-xl p-3 pl-10 outline-none focus:ring-2 focus:ring-primary/50"
              value={productionDate}
              onChange={(e) => setProductionDate(e.target.value)}
            />
          </div>

          <button
            onClick={generateLabel}
            disabled={!selectedRecipe}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Tag size={18} />
            Gerar Etiqueta
          </button>
        </div>
      </div>

      {/* Label Preview */}
      {labelData ? (
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Prévia da Etiqueta</h3>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 text-sm bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-lg transition-all"
            >
              {copied ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>

          {/* Label Visual */}
          <div className="bg-white text-black rounded-xl p-6 max-w-sm mx-auto border-2 border-dashed border-black/20">
            <p className="text-xl font-bold text-center mb-4 border-b border-black/20 pb-3">
              {labelData.name}
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar size={16} />
                  <span className="text-sm font-medium">Fabricação:</span>
                </div>
                <span className="font-bold">{labelData.production}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span className="text-sm font-medium">Validade:</span>
                </div>
                <span className="font-bold text-red-600">{labelData.expiry}</span>
              </div>
            </div>

            <p className="text-xs text-center mt-4 text-gray-500">
              Válido por {labelData.validity} dias após a fabricação
            </p>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Produto</p>
              <p className="font-bold">{labelData.name}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Produzido em</p>
              <p className="font-bold">{labelData.production}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Vence em</p>
              <p className="font-bold text-destructive">{labelData.expiry}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass rounded-[2rem] p-12 text-center">
          <Tag size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-bold mb-2">Calculadora de Etiquetas</h3>
          <p className="text-muted-foreground">
            Selecione uma receita e a data de produção para gerar automaticamente os dados da etiqueta de validade.
          </p>
        </div>
      )}
    </div>
  );
};

export default LabelCalculator;
