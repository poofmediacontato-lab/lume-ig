import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Check, ChefHat, Clock3, MessageCircle, PackageCheck, Send, ShieldCheck, TrendingDown } from 'lucide-react';
import lumeLogo from '@/assets/lume-logo.png';
import ProfitCalculator from '@/components/lume/ProfitCalculator';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { DIAGNOSTIC_WHATSAPP } from '@/constants';

const diagnosticMessage = encodeURIComponent('Olá! Gostaria de marcar um Diagnóstico de Lucro gratuito para o meu negócio de alimentação.');
const whatsappUrl = `https://wa.me/${DIAGNOSTIC_WHATSAPP}?text=${diagnosticMessage}`;

const reveal = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' as const } },
};

const Landing: React.FC = () => {
  const [contactForm, setContactForm] = React.useState({ name: '', email: '', whatsapp: '', message: '' });
  const [sending, setSending] = React.useState(false);

  const handleContactSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Preencha os campos obrigatórios.');
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke('send-contact', { body: contactForm });
      if (error) throw error;
      toast.success('Mensagem enviada. Entraremos em contacto consigo em breve.');
      setContactForm({ name: '', email: '', whatsapp: '', message: '' });
    } catch {
      toast.error('Não foi possível enviar. Tente novamente ou fale connosco pelo WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/80 bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#inicio" className="flex items-center gap-3" aria-label="Lume — início">
            <img src={lumeLogo} alt="" className="h-9 w-9 rounded-lg" />
            <span className="font-display text-xl font-bold text-accent">Lume</span>
          </a>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex" aria-label="Navegação principal">
            <a href="#calculo" className="transition-colors hover:text-foreground">Calcular margem</a>
            <a href="#diagnostico" className="transition-colors hover:text-foreground">O diagnóstico</a>
            <a href="#produto" className="transition-colors hover:text-foreground">Como o Lume ajuda</a>
          </nav>
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" className="h-10 border-accent/20 px-3 text-sm font-semibold text-accent hover:border-primary hover:text-accent sm:px-4">
              <Link to="/auth">Aceder ao Lume <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="hidden h-10 items-center gap-2 bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 sm:flex">
              <MessageCircle className="h-4 w-4" /> Diagnóstico gratuito
            </a>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" className="border-b border-border bg-background px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-36">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
            <motion.div initial="hidden" animate="visible" variants={reveal}>
              <p className="mb-5 flex items-center gap-2 text-xs font-bold uppercase text-primary">
                <span className="h-px w-8 bg-primary" /> Consultoria de lucros para restauração
              </p>
              <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.12] text-accent sm:text-5xl lg:text-[56px]">
                Sabe quanto realmente sobra em cada prato?
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                O Lume ajuda negócios de alimentação em Angola a descobrir o custo real de cada receita, a margem que sobra e onde o dinheiro se perde.
              </p>
              <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex h-13 items-center gap-2 bg-primary px-6 py-3.5 font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5">
                  <MessageCircle className="h-5 w-5" /> Marcar diagnóstico gratuito
                </a>
                <a href="#calculo" className="inline-flex items-center gap-2 py-3 font-semibold text-accent">Ver um cálculo real <ArrowRight className="h-4 w-4" /></a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
                {['20 minutos', '1–3 receitas', 'Sem compromisso'].map((item) => <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />{item}</span>)}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65, delay: 0.12 }} className="relative min-w-0">
              <div className="absolute -left-4 top-10 hidden h-24 w-1 bg-primary lg:block" />
              <ProfitCalculator />
            </motion.div>
          </div>
        </section>

        <section id="calculo" className="bg-accent px-5 py-20 text-accent-foreground sm:px-8 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={reveal}>
                <p className="text-xs font-bold uppercase text-primary">O problema não aparece na facturação</p>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">15.000 Kz de venda não são 15.000 Kz de lucro.</h2>
                <p className="mt-5 leading-relaxed text-accent-foreground/70">Ingredientes são apenas uma parte do custo. Embalagem, gás, energia, salários, renda e desperdício também reduzem o que realmente sobra.</p>
              </motion.div>
              <div className="grid border-y border-accent-foreground/20 sm:grid-cols-3">
                {[
                  { value: '8.000 Kz', label: 'Custo total estimado', icon: TrendingDown },
                  { value: '7.000 Kz', label: 'Margem antes de outros efeitos', icon: BarChart3 },
                  { value: '46,7%', label: 'Margem estimada', icon: ShieldCheck },
                ].map((item) => (
                  <div key={item.label} className="group relative border-b border-accent-foreground/20 py-8 transition-all duration-300 hover:-translate-y-1 hover:bg-accent-foreground/5 sm:border-b-0 sm:border-r sm:px-7 last:border-0">
                    <span className="absolute left-0 top-0 h-0 w-0.5 bg-primary transition-all duration-300 group-hover:h-full" />
                    <item.icon className="mb-5 h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
                    <p className="text-2xl font-bold tabular-nums transition-colors duration-300 group-hover:text-primary">{item.value}</p>
                    <p className="mt-2 text-sm leading-relaxed text-accent-foreground/60">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="diagnostico" className="px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase text-primary">Diagnóstico de Lucro</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-accent sm:text-4xl">Primeiro medimos. Depois mostramos o Lume.</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Uma conversa de negócio com os seus números — não uma demonstração genérica de software.</p>
            </div>
            <div className="mt-12 grid border border-border bg-card lg:grid-cols-3">
              {[
                { n: '01', title: 'Conversa de 20 minutos', text: 'Percebemos o preço, volume de vendas, custos e desperdícios que hoje entram na sua decisão.', icon: Clock3 },
                { n: '02', title: 'Análise de 1–3 receitas', text: 'Reconstruímos o custo das receitas mais relevantes com ingredientes, quantidades e custos esquecidos.', icon: ChefHat },
                { n: '03', title: 'Controlo sempre actualizado', text: 'O Lume organiza fichas, stock, desperdício e vendas para manter a margem visível.', icon: PackageCheck },
              ].map((step) => (
                <motion.div key={step.n} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal} className="group relative overflow-hidden border-b border-border p-7 transition-all duration-300 last:border-0 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-accent/5 lg:border-b-0 lg:border-r lg:p-9">
                  <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                  <div className="mb-10 flex items-start justify-between">
                    <span className="text-xs font-bold text-primary transition-transform duration-300 group-hover:-translate-y-0.5">{step.n}</span>
                    <step.icon className="h-6 w-6 text-accent transition-all duration-300 group-hover:scale-110 group-hover:text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-accent">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="produto" className="border-y border-border bg-secondary/35 px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase text-primary">O produto por trás da promessa</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-accent sm:text-4xl">O cálculo deixa de depender de folhas soltas e memória.</h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">O que fazemos manualmente no diagnóstico passa a ser organizado e actualizado no Lume.</p>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 font-bold text-accent hover:text-primary">Analisar o meu negócio <ArrowRight className="h-4 w-4" /></a>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {[
                ['Ficha Técnica', 'Padroniza ingredientes, quantidades e o custo de cada receita.'],
                ['Margem e lucro', 'Mostra quanto sobra com base no preço e nos custos registados.'],
                ['Stock e desperdício', 'Transforma consumo e perdas em valores visíveis para decidir melhor.'],
                ['Vendas e indicadores', 'Liga a operação diária à leitura do resultado real do negócio.'],
              ].map(([title, text], index) => (
                <div key={title} className="group grid cursor-default grid-cols-[40px_1fr] gap-4 py-5 transition-all duration-300 hover:translate-x-2 hover:bg-card/60 sm:px-4">
                  <span className="flex h-7 w-7 items-center justify-center text-sm font-bold text-primary transition-transform duration-300 group-hover:scale-110">0{index + 1}</span>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-accent transition-colors duration-300 group-hover:text-primary">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 -translate-x-2 text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-primary px-5 py-16 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div><p className="text-xs font-bold uppercase text-primary-foreground/70">Oferta inicial</p><h2 className="mt-2 max-w-2xl font-display text-3xl font-bold text-primary-foreground">Descubra onde o seu negócio ganha — e onde perde.</h2></div>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 bg-accent px-6 py-4 font-bold text-accent-foreground transition-transform hover:-translate-y-0.5"><MessageCircle className="h-5 w-5" /> Marcar no WhatsApp</a>
          </div>
        </section>

        <section id="contacto" className="px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div><p className="text-xs font-bold uppercase text-primary">Contacto alternativo</p><h2 className="mt-3 font-display text-3xl font-bold text-accent">Prefere deixar uma mensagem?</h2><p className="mt-4 leading-relaxed text-muted-foreground">Diga-nos qual é o seu negócio e que receita gostaria de analisar. Entraremos em contacto consigo.</p></div>
            <form onSubmit={handleContactSubmit} className="grid gap-5 border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-accent/5 sm:grid-cols-2 sm:p-8">
              <label className="space-y-2"><span className="text-sm font-semibold">Nome *</span><input required maxLength={100} value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="h-12 w-full border border-input bg-background px-4 outline-none transition-colors duration-300 focus:border-primary/50 focus:ring-2 focus:ring-ring" /></label>
              <label className="space-y-2"><span className="text-sm font-semibold">Email *</span><input required type="email" maxLength={255} value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} className="h-12 w-full border border-input bg-background px-4 outline-none transition-colors duration-300 focus:border-primary/50 focus:ring-2 focus:ring-ring" /></label>
              <label className="space-y-2"><span className="text-sm font-semibold">WhatsApp</span><input type="tel" placeholder="+244 9XX XXX XXX" maxLength={24} value={contactForm.whatsapp} onChange={(e) => setContactForm({ ...contactForm, whatsapp: e.target.value })} className="h-12 w-full border border-input bg-background px-4 outline-none transition-colors duration-300 focus:border-primary/50 focus:ring-2 focus:ring-ring" /></label>
              <label className="space-y-2 sm:col-span-2"><span className="text-sm font-semibold">Mensagem *</span><textarea required rows={4} maxLength={1000} value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className="w-full resize-none border border-input bg-background p-4 outline-none transition-colors duration-300 focus:border-primary/50 focus:ring-2 focus:ring-ring" placeholder="Gostaria de analisar a receita..." /></label>
              <Button type="submit" disabled={sending} className="h-12 sm:col-span-2"><Send className="h-4 w-4" />{sending ? 'A enviar...' : 'Enviar mensagem'}</Button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-accent px-5 py-9 text-accent-foreground sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><img src={lumeLogo} alt="" className="h-8 w-8 rounded-md" /><div><p className="font-display font-bold">Lume</p><p className="text-xs text-accent-foreground/55">Inteligência Gastronómica</p></div></div><p className="text-xs text-accent-foreground/50">© {new Date().getFullYear()} Lume. Clareza de lucro para negócios de alimentação.</p></div>
      </footer>
    </div>
  );
};

export default Landing;