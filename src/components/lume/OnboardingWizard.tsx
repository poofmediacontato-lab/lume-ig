import React from 'react';
import { ArrowLeft, ArrowRight, Building2, Check, Target, UtensilsCrossed } from 'lucide-react';
import { BusinessConfig } from '@/types';
import { Button } from '@/components/ui/button';

interface OnboardingWizardProps {
  config: BusinessConfig;
  onComplete: (config: BusinessConfig, createRecipe: boolean) => void;
}

const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ config, onComplete }) => {
  const [step, setStep] = React.useState(1);
  const [draft, setDraft] = React.useState<BusinessConfig>({ ...config, currency: config.currency || 'AOA' });

  const finish = (createRecipe: boolean) => onComplete({ ...draft, onboardingCompleted: true }, createRecipe);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-accent/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="w-full max-w-xl overflow-hidden border border-border bg-card shadow-2xl">
        <div className="border-b border-border px-6 py-5 sm:px-8">
          <div className="mb-4 flex gap-2" aria-label={`Passo ${step} de 3`}>
            {[1, 2, 3].map((item) => (
              <span key={item} className={`h-1.5 flex-1 ${item <= step ? 'bg-primary' : 'bg-secondary'}`} />
            ))}
          </div>
          <p className="text-xs font-bold uppercase text-primary">Configuração inicial · {step}/3</p>
          <h1 id="onboarding-title" className="mt-1 font-display text-2xl font-bold text-foreground">
            {step === 1 ? 'Vamos conhecer o seu negócio' : step === 2 ? 'Defina a sua referência de lucro' : 'Comece por uma receita real'}
          </h1>
        </div>

        <div className="min-h-[310px] p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex h-11 w-11 items-center justify-center bg-primary/15 text-primary"><Building2 /></div>
              <p className="text-sm leading-relaxed text-muted-foreground">Estes dados identificam o negócio nos seus documentos e indicadores.</p>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Nome do negócio</span>
                <input value={draft.name === 'Minha Gastronomia' ? '' : draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Ex.: Restaurante Horizonte" className="h-12 w-full border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring" autoFocus />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">NIF <span className="font-normal text-muted-foreground">(opcional)</span></span>
                <input value={draft.nif} onChange={(e) => setDraft({ ...draft, nif: e.target.value })} placeholder="Número de identificação fiscal" className="h-12 w-full border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring" />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex h-11 w-11 items-center justify-center bg-primary/15 text-primary"><Target /></div>
              <p className="text-sm leading-relaxed text-muted-foreground">O Lume usará estes valores para apresentar custos, margens e progresso.</p>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Moeda da operação</span>
                <select value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value as BusinessConfig['currency'] })} className="h-12 w-full border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring">
                  <option value="AOA">Kwanza (Kz)</option>
                  <option value="MZN">Metical (MT)</option>
                  <option value="BRL">Real (R$)</option>
                </select>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Meta mensal de lucro</span>
                <div className="flex h-12 items-center border border-input bg-background px-4 focus-within:ring-2 focus-within:ring-ring">
                  <input type="number" min="0" value={draft.monthlyGoal} onChange={(e) => setDraft({ ...draft, monthlyGoal: Number(e.target.value) })} className="min-w-0 flex-1 bg-transparent outline-none" />
                  <span className="font-bold text-muted-foreground">{draft.currency === 'AOA' ? 'Kz' : draft.currency === 'MZN' ? 'MT' : 'R$'}</span>
                </div>
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center bg-primary/15 text-primary"><UtensilsCrossed /></div>
              <div>
                <h2 className="font-display text-xl font-bold">Qual receita vende mais?</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Comece por ela. Registe ingredientes, quantidades e custos para descobrir o que realmente sobra por unidade.</p>
              </div>
              <div className="grid gap-3 text-left sm:grid-cols-3">
                {['Ingredientes e quantidades', 'Custos directos', 'Margem real'].map((item) => <div key={item} className="flex items-center gap-2 border border-border bg-secondary/40 p-3 text-xs font-semibold"><Check className="h-4 w-4 text-primary" />{item}</div>)}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-secondary/30 px-6 py-4 sm:px-8">
          {step > 1 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" />Voltar</Button> : <span />}
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)} disabled={step === 1 && (!draft.name || draft.name === 'Minha Gastronomia')}>Continuar<ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => finish(false)}>Ver painel</Button>
              <Button onClick={() => finish(true)}>Criar primeira ficha<ArrowRight className="h-4 w-4" /></Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;