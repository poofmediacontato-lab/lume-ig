import React from 'react';
import { Calculator, Equal, Minus, ScanLine } from 'lucide-react';
import feijoadaAsset from '@/assets/feijoada-ficha-tecnica.jpeg.asset.json';

const formatKz = (value: number) => `${value.toLocaleString('pt-AO')} Kz`;
const technicalSheetImageUrl = `https://lumeig.lovable.app${feijoadaAsset.url}`;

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
    <div className="profit-visual overflow-hidden border border-accent/20 bg-accent shadow-2xl shadow-accent/15">
      <div className="grid lg:grid-cols-[1.2fr_0.8fr]">
        <div className="group relative min-h-[320px] overflow-hidden lg:min-h-full">
          <img
            src={technicalSheetImageUrl}
            alt="Ingredientes da feijoada identificados sobre o prato pronto"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-accent via-accent/10 to-accent/45" />
          <div className="profit-hud-grid absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="profit-scan-line absolute inset-y-0 z-10 w-px bg-primary shadow-glow" aria-hidden="true" />
          <div className="absolute left-4 top-4 flex items-center gap-2.5 border border-accent-foreground/25 bg-accent/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-accent-foreground backdrop-blur-md sm:left-5 sm:top-5 sm:px-5 sm:py-3 sm:text-sm">
            <ScanLine className="h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5" />
            Ficha técnica em análise
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
            <p className="mb-2 text-[10px] font-bold uppercase text-primary">Ingredientes → custo → margem</p>
            <h2 className="max-w-xs font-display text-3xl font-bold leading-tight text-accent-foreground">
              Veja o que <span className="text-primary">realmente</span> sobra
            </h2>
          </div>
        </div>

        <div className="bg-accent text-accent-foreground">
          <div className="flex items-center gap-3 border-b border-accent-foreground/15 bg-[hsl(var(--lume-navy-light))] px-5 py-4 sm:px-6">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-primary text-primary-foreground">
              <Calculator className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase text-primary">Exemplo do diagnóstico</p>
              <p className="text-sm font-semibold">Cálculo em tempo real</p>
            </div>
          </div>

          <div className="space-y-3 p-5 sm:p-6">
            {fields.map((field, index) => (
              <label key={field.label} className="block">
                <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-accent-foreground/85">
                  {index > 0 && <Minus className="h-3 w-3 text-primary" />}
                  {field.label}
                </span>
                <div className="flex h-10 items-center border border-accent-foreground/20 bg-white/5 px-3 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40">
                  <input
                    type="number"
                    min="0"
                    value={field.value}
                    onChange={(event) => field.setter(Math.max(0, Number(event.target.value)))}
                    className="min-w-0 flex-1 bg-transparent text-sm font-bold tabular-nums text-accent-foreground outline-none placeholder:text-accent-foreground/40"
                    aria-label={field.label}
                  />
                  <span className="text-xs font-bold text-accent-foreground/55">Kz</span>
                </div>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 border-t border-accent-foreground/15 bg-[hsl(var(--lume-navy-light))]">
            <div className="p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase text-accent-foreground/60">Custo total</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-accent-foreground">{formatKz(totalCost)}</p>
            </div>
            <div className="border-l border-accent-foreground/15 bg-primary/15 p-4 sm:p-5">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-primary">
                <Equal className="h-3.5 w-3.5" /> Margem
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-accent-foreground">{formatKz(estimatedMargin)}</p>
              <p className="mt-1 text-xs font-bold tabular-nums text-accent-foreground/60">
                {marginPercent.toLocaleString('pt-AO', { maximumFractionDigits: 1 })}% da venda
              </p>
            </div>
          </div>

          <p className="border-t border-accent-foreground/15 px-5 py-3 text-[10px] leading-relaxed text-accent-foreground/55 sm:px-6">
            Este é um exemplo comercial. O valor real depende dos dados do seu negócio.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProfitCalculator;