import React from 'react';
import { Calculator, Equal, Minus } from 'lucide-react';

const formatKz = (value: number) => `${value.toLocaleString('pt-AO')} Kz`;

const ProfitCalculator: React.FC = () => {
  const [salePrice, setSalePrice] = React.useState(15000);
  const [ingredients, setIngredients] = React.useState(5500);
  const [directCosts, setDirectCosts] = React.useState(300);
  const [operatingCosts, setOperatingCosts] = React.useState(2200);

  const totalCost = ingredients + directCosts + operatingCosts;
  const estimatedMargin = salePrice - totalCost;
  const marginPercent = salePrice > 0 ? (estimatedMargin / salePrice) * 100 : 0;

  const fields = [
    { label: 'Preço de venda', value: salePrice, setter: setSalePrice },
    { label: 'Ingredientes', value: ingredients, setter: setIngredients },
    { label: 'Embalagem e custos directos', value: directCosts, setter: setDirectCosts },
    { label: 'Custos operacionais rateados', value: operatingCosts, setter: setOperatingCosts },
  ];

  return (
    <div className="border border-border bg-card shadow-xl shadow-accent/5">
      <div className="border-b border-border bg-accent p-5 text-accent-foreground sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase text-primary">Exemplo do diagnóstico</p>
            <h2 className="font-display text-xl font-bold sm:text-2xl">Veja o que realmente sobra</h2>
          </div>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5 p-5 sm:p-7">
          {fields.map((field, index) => (
            <label key={field.label} className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                {index > 0 && <Minus className="h-3.5 w-3.5 text-muted-foreground" />}
                {field.label}
              </span>
              <div className="flex h-12 items-center border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
                <input
                  type="number"
                  min="0"
                  value={field.value}
                  onChange={(event) => field.setter(Math.max(0, Number(event.target.value)))}
                  className="min-w-0 flex-1 bg-transparent text-base font-semibold tabular-nums outline-none"
                  aria-label={field.label}
                />
                <span className="text-sm font-bold text-muted-foreground">Kz</span>
              </div>
            </label>
          ))}
        </div>

        <div className="flex flex-col justify-between border-t border-border bg-secondary/45 p-5 sm:p-7 lg:border-l lg:border-t-0">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Custo total estimado</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{formatKz(totalCost)}</p>
          </div>
          <div className="my-6 h-px bg-border" />
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
              <Equal className="h-4 w-4" />
              Margem estimada
            </div>
            <p className="font-display text-4xl font-bold tabular-nums text-foreground">{formatKz(estimatedMargin)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {marginPercent.toLocaleString('pt-AO', { maximumFractionDigits: 1 })}% do preço de venda, antes de outros efeitos.
            </p>
          </div>
          <p className="mt-8 border-l-2 border-primary pl-3 text-xs leading-relaxed text-muted-foreground">
            Este é um exemplo comercial. O valor real depende dos dados do seu negócio.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfitCalculator;