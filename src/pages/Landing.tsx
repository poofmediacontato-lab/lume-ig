import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChefHat, TrendingUp, Package, Calculator, 
  BarChart3, Sparkles, ArrowRight, CheckCircle2,
  Star, Zap, Shield, HelpCircle, MessageSquare, Send
} from 'lucide-react';
import lumeLogo from '@/assets/lume-logo.png';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const Landing: React.FC = () => {
  const [contactForm, setContactForm] = useState({ name: '', email: '', whatsapp: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Preencha todos os campos obrigatórios.');
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke('send-contact', {
        body: {
          name: contactForm.name,
          email: contactForm.email,
          whatsapp: contactForm.whatsapp,
          message: contactForm.message,
        },
      });
      if (error) throw error;
      toast.success('Mensagem enviada com sucesso! Entraremos em contato em breve.');
      setContactForm({ name: '', email: '', whatsapp: '', message: '' });
    } catch {
      toast.error('Erro ao enviar. Tente novamente.');
    } finally {
      setSending(false);
    }
  };

  const faqs = [
    {
      q: 'Posso testar o Lume antes de assinar?',
      a: 'Sim! Oferecemos um plano gratuito que permite criar até 2 fichas técnicas, controlar estoque básico e acessar relatórios mensais. Você pode experimentar todas as funcionalidades essenciais sem compromisso e sem necessidade de cartão de crédito.',
    },
    {
      q: 'Como o Lume calcula o preço dos meus produtos?',
      a: 'O Lume calcula o custo de produção somando o valor de cada ingrediente utilizado na ficha técnica, considerando as quantidades exatas. A partir do custo total, você define a margem de lucro desejada e o sistema sugere o preço de venda ideal, garantindo que você nunca venda abaixo do custo.',
    },
    {
      q: 'O sistema funciona em dispositivos móveis?',
      a: 'Sim! O Lume é totalmente responsivo e funciona como um aplicativo no seu celular ou tablet. Você pode acessar fichas técnicas, registrar vendas e controlar estoque diretamente do seu smartphone, esteja na cozinha ou em qualquer lugar.',
    },
    {
      q: 'Posso cancelar minha assinatura a qualquer momento?',
      a: 'Sim, você pode cancelar sua assinatura a qualquer momento, sem taxas ou multas. Ao cancelar, você mantém acesso até o fim do período já pago e pode voltar ao plano gratuito quando quiser.',
    },
    {
      q: 'Há suporte disponível para me ajudar a começar?',
      a: 'Com certeza! Oferecemos suporte via WhatsApp para todos os planos. Nosso time está pronto para ajudar com configuração inicial, dúvidas sobre funcionalidades e otimização do seu uso da plataforma. Clientes dos planos pagos têm acesso a suporte prioritário.',
    },
  ];

  const features = [
    {
      icon: <ChefHat className="w-7 h-7" />,
      title: 'Fichas Técnicas',
      description: 'Crie e gerencie fichas técnicas com cálculo automático de custo por porção.',
    },
    {
      icon: <Calculator className="w-7 h-7" />,
      title: 'Precificação Inteligente',
      description: 'Defina preços com margens ideais e nunca mais perca dinheiro nas vendas.',
    },
    {
      icon: <Package className="w-7 h-7" />,
      title: 'Controle de Estoque',
      description: 'Monitore insumos em tempo real com alertas de estoque baixo.',
    },
    {
      icon: <BarChart3 className="w-7 h-7" />,
      title: 'Relatórios de Vendas',
      description: 'Acompanhe faturamento, lucro e desempenho com dashboards visuais.',
    },
    {
      icon: <Sparkles className="w-7 h-7" />,
      title: 'IA Gastronômica',
      description: 'Gere receitas com inteligência artificial e otimize seus processos.',
    },
    {
      icon: <TrendingUp className="w-7 h-7" />,
      title: 'Gestão Operacional',
      description: 'Lista de compras, controle de desperdício e plano de produção integrados.',
    },
  ];

  const testimonials = [
    {
      name: 'Mariana Silva',
      role: 'Confeiteira',
      text: 'O Lume transformou meu negócio. Antes eu perdia dinheiro sem saber, agora tenho controle total dos meus custos.',
      stars: 5,
    },
    {
      name: 'Carlos Mendes',
      role: 'Chef Executivo',
      text: 'A funcionalidade de fichas técnicas é incrível. Economizo horas de trabalho toda semana.',
      stars: 5,
    },
    {
      name: 'Ana Beatriz',
      role: 'Dona de Padaria',
      text: 'Finalmente consigo precificar corretamente meus produtos. Meu lucro aumentou 40% em 3 meses.',
      stars: 5,
    },
  ];

  const plans = [
    {
      name: 'Gratuito',
      price: '0',
      features: ['Até 2 fichas técnicas', 'Controle básico de estoque', 'Relatório mensal'],
      highlighted: false,
    },
    {
      name: 'Profissional',
      price: '49',
      features: ['Fichas ilimitadas', 'IA Gastronômica', 'Relatórios avançados', 'Suporte prioritário'],
      highlighted: true,
    },
    {
      name: 'Empresarial',
      price: '99',
      features: ['Tudo do Profissional', 'Multi-unidades', 'API de integração', 'Consultoria mensal'],
      highlighted: false,
    },
  ];

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' as const },
    }),
  };

  return (
    <div className="min-h-screen bg-white text-[#000000] font-sans overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={lumeLogo} alt="Lume" className="w-9 h-9 rounded-lg" />
            <span className="font-display text-xl font-bold text-[#14213D] tracking-tight">Lume</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#14213D]/70">
            <a href="#features" className="hover:text-[#FCA311] transition-colors">Funcionalidades</a>
            <a href="#testimonials" className="hover:text-[#FCA311] transition-colors">Depoimentos</a>
            <a href="#pricing" className="hover:text-[#FCA311] transition-colors">Planos</a>
            <a href="#faq" className="hover:text-[#FCA311] transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-[#FCA311] transition-colors">Contato</a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/auth"
              className="text-sm font-medium text-[#14213D] hover:text-[#FCA311] transition-colors"
            >
              Entrar
            </Link>
            <Link
              to="/auth"
              className="bg-[#FCA311] hover:bg-[#e5940f] text-[#000000] font-semibold text-sm px-5 py-2.5 rounded-full transition-all duration-200 shadow-lg shadow-[#FCA311]/25"
            >
              Começar Grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 min-h-[90vh] flex items-center overflow-hidden">
        {/* Video Background */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-[#14213D]/75" />
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 bg-[#FCA311]/10 text-[#FCA311] text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
              <Zap className="w-4 h-4" />
              Inteligência Gastronômica & Gestão
            </span>
          </motion.div>

          <motion.h1
            className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] tracking-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Pare de perder dinheiro.
            <br />
            <span className="text-gradient-amber">Lucre com precisão.</span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            O Lume é a plataforma completa para profissionais da gastronomia que querem 
            controlar custos, precificar corretamente e aumentar o lucro do seu negócio.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Link
              to="/auth"
              className="group bg-[#FCA311] hover:bg-[#e5940f] text-[#000000] font-bold text-base px-8 py-4 rounded-full transition-all duration-300 shadow-xl shadow-[#FCA311]/30 hover:shadow-[#FCA311]/50 flex items-center gap-2"
            >
              Experimentar Grátis
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="text-white font-medium text-base px-8 py-4 rounded-full border-2 border-white/30 hover:border-white transition-all duration-200"
            >
              Ver Funcionalidades
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div
            className="mt-12 flex items-center justify-center gap-3 text-sm text-white/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FCA311] to-[#14213D] border-2 border-white"
                />
              ))}
            </div>
            <span>+500 profissionais já utilizam o Lume</span>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-[#14213D]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Tudo o que você precisa em <span className="text-gradient-amber">um só lugar</span>
            </h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              Ferramentas poderosas para transformar seu negócio gastronômico.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-7 hover:bg-white/10 hover:-translate-y-1.5 hover:border-[#FCA311]/40 hover:shadow-xl hover:shadow-[#FCA311]/10 transition-all duration-300 group"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={fadeUp}
              >
                <div className="w-12 h-12 rounded-xl bg-[#FCA311]/15 flex items-center justify-center text-[#FCA311] mb-5 group-hover:bg-[#FCA311]/25 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 bg-[#000000]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '500+', label: 'Profissionais' },
            { value: '10k+', label: 'Fichas Criadas' },
            { value: '40%', label: 'Aumento no Lucro' },
            { value: '4.9', label: 'Avaliação Média' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <div className="font-display text-4xl md:text-5xl font-extrabold text-gradient-amber mb-1">{stat.value}</div>
              <div className="text-white/40 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[#14213D] mb-4 tracking-tight">
              Quem usa, <span className="text-[#FCA311]">recomenda</span>
            </h2>
            <p className="text-[#14213D]/50 text-lg">
              Veja o que nossos clientes dizem sobre o Lume.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                className="bg-[#E5E5E5]/30 border border-[#E5E5E5] rounded-2xl p-7 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-[#14213D]/10 hover:bg-white transition-all duration-300"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(t.stars)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-[#FCA311] text-[#FCA311]" />
                  ))}
                </div>
                <p className="text-[#14213D]/70 text-sm leading-relaxed mb-5">"{t.text}"</p>
                <div>
                  <p className="font-bold text-[#14213D] text-sm">{t.name}</p>
                  <p className="text-[#14213D]/40 text-xs">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6 bg-[#E5E5E5]/30">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[#14213D] mb-4 tracking-tight">
              Planos para cada momento do seu <span className="text-[#FCA311]">negócio</span>
            </h2>
            <p className="text-[#14213D]/50 text-lg">
              Comece grátis e evolua conforme cresce.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                className={`rounded-2xl p-8 border-2 transition-all duration-300 ${
                  plan.highlighted
                    ? 'bg-[#14213D] border-[#FCA311] text-white scale-105 shadow-2xl shadow-[#FCA311]/20'
                    : 'bg-white border-[#E5E5E5] text-[#14213D] hover:border-[#14213D]/30'
                }`}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                {plan.highlighted && (
                  <span className="inline-block bg-[#FCA311] text-[#000000] text-xs font-bold px-3 py-1 rounded-full mb-4">
                    Mais Popular
                  </span>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold">R${plan.price}</span>
                  <span className={`text-sm ${plan.highlighted ? 'text-white/50' : 'text-[#14213D]/40'}`}>/mês</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-[#FCA311]' : 'text-[#FCA311]'}`} />
                      <span className={plan.highlighted ? 'text-white/80' : 'text-[#14213D]/70'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/auth"
                  className={`block text-center font-semibold py-3 rounded-full transition-all duration-200 ${
                    plan.highlighted
                      ? 'bg-[#FCA311] text-[#000000] hover:bg-[#e5940f] shadow-lg shadow-[#FCA311]/30'
                      : 'bg-[#14213D] text-white hover:bg-[#14213D]/90'
                  }`}
                >
                  Começar Agora
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-12 h-12 rounded-xl bg-[#FCA311]/15 flex items-center justify-center text-[#FCA311] mx-auto mb-4">
              <HelpCircle className="w-7 h-7" />
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[#14213D] mb-4 tracking-tight">
              Perguntas Frequentes
            </h2>
            <p className="text-[#14213D]/50 text-lg">
              Tire suas dúvidas sobre o Lume.
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <AccordionItem value={`faq-${i}`} className="border border-[#E5E5E5] rounded-xl px-6 data-[state=open]:bg-[#FCA311]/5 transition-colors">
                  <AccordionTrigger className="text-left text-[#14213D] font-semibold hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-[#14213D]/70 leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Fale Conosco */}
      <section id="contact" className="py-20 px-6 bg-[#E5E5E5]/30">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-12 h-12 rounded-xl bg-[#FCA311]/15 flex items-center justify-center text-[#FCA311] mx-auto mb-4">
              <MessageSquare className="w-7 h-7" />
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-[#14213D] mb-4 tracking-tight">
              Fale Conosco
            </h2>
            <p className="text-[#14213D]/50 text-lg">
              Tem alguma dúvida ou sugestão? Envie sua mensagem.
            </p>
          </div>

          <motion.form
            onSubmit={handleContactSubmit}
            className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-5 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <label className="block text-sm font-semibold text-[#14213D] mb-1.5">Nome *</label>
              <input
                type="text"
                value={contactForm.name}
                onChange={(e) => setContactForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Seu nome completo"
                className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] bg-[#E5E5E5]/20 text-[#14213D] placeholder:text-[#14213D]/30 focus:outline-none focus:ring-2 focus:ring-[#FCA311]/50 focus:border-[#FCA311] transition-all"
                maxLength={100}
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#14213D] mb-1.5">Email *</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm(p => ({ ...p, email: e.target.value }))}
                  placeholder="seu@email.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] bg-[#E5E5E5]/20 text-[#14213D] placeholder:text-[#14213D]/30 focus:outline-none focus:ring-2 focus:ring-[#FCA311]/50 focus:border-[#FCA311] transition-all"
                  maxLength={255}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#14213D] mb-1.5">WhatsApp</label>
                <input
                  type="tel"
                  value={contactForm.whatsapp}
                  onChange={(e) => setContactForm(p => ({ ...p, whatsapp: e.target.value }))}
                  placeholder="+244 9XX XXX XXX"
                  className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] bg-[#E5E5E5]/20 text-[#14213D] placeholder:text-[#14213D]/30 focus:outline-none focus:ring-2 focus:ring-[#FCA311]/50 focus:border-[#FCA311] transition-all"
                  maxLength={20}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#14213D] mb-1.5">Mensagem *</label>
              <textarea
                value={contactForm.message}
                onChange={(e) => setContactForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Escreva sua mensagem aqui..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-[#E5E5E5] bg-[#E5E5E5]/20 text-[#14213D] placeholder:text-[#14213D]/30 focus:outline-none focus:ring-2 focus:ring-[#FCA311]/50 focus:border-[#FCA311] transition-all resize-none"
                maxLength={1000}
                required
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="w-full bg-[#FCA311] hover:bg-[#e5940f] text-[#000000] font-bold py-3.5 rounded-full transition-all duration-200 shadow-lg shadow-[#FCA311]/25 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Enviando...' : 'Enviar Mensagem'}
            </button>
          </motion.form>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 px-6 bg-[#14213D]">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Shield className="w-12 h-12 text-[#FCA311] mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Pronto para transformar seu negócio?
            </h2>
            <p className="text-white/50 text-lg mb-8">
              Junte-se a centenas de profissionais que já estão lucrando mais com o Lume. 
              Comece grátis, sem cartão de crédito.
            </p>
            <Link
              to="/auth"
              className="group inline-flex items-center gap-2 bg-[#FCA311] hover:bg-[#e5940f] text-[#000000] font-bold text-lg px-10 py-4 rounded-full transition-all duration-300 shadow-xl shadow-[#FCA311]/30 hover:shadow-[#FCA311]/50"
            >
              Criar Minha Conta Grátis
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 bg-[#000000] border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={lumeLogo} alt="Lume" className="w-7 h-7 rounded-md" />
            <span className="text-white font-bold">Lume</span>
          </div>
          <p className="text-white/30 text-sm">
            © {new Date().getFullYear()} Lume. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
