import React, { useEffect, useMemo, useState } from 'react';
import { Download, X, Smartphone, Monitor, Share, Plus, ExternalLink } from 'lucide-react';
import { usePWA, isInIframe } from '@/hooks/usePWA';
import { useToast } from '@/hooks/use-toast';

const PUBLISHED_URL = 'https://lumeig.lovable.app';

type Platform = 'ios' | 'android' | 'desktop-chromium' | 'desktop-safari' | 'desktop-firefox' | 'other';

function detectPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other';
  const ua = navigator.userAgent;
  const uaLow = ua.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(uaLow) || (uaLow.includes('mac') && 'ontouchend' in document);
  if (isIOS) return 'ios';
  if (/android/.test(uaLow)) return 'android';
  if (uaLow.includes('edg/') || (uaLow.includes('chrome') && !uaLow.includes('edg/'))) return 'desktop-chromium';
  if (uaLow.includes('safari')) return 'desktop-safari';
  if (uaLow.includes('firefox')) return 'desktop-firefox';
  return 'other';
}

const DISMISS_KEY = 'lume_install_btn_dismissed_until';

const InstallAppButton: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const { toast } = useToast();
  const platform = useMemo(detectPlatform, []);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || '0');
      return Date.now() < until;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isInstalled) setOpen(false);
  }, [isInstalled]);

  if (isInstalled) return null;
  if (dismissed) return null;

  const isMobile = platform === 'ios' || platform === 'android';
  const Icon = isMobile ? Smartphone : Monitor;

  const handleClick = async () => {
    // Dentro do editor/preview (iframe) o navegador NUNCA dispara o prompt de instalação.
    // Abrimos a versão publicada numa nova aba, onde a instalação funciona com 1 clique.
    if (isInIframe) {
      const publishedWindow = window.open(PUBLISHED_URL, '_blank', 'noopener,noreferrer');
      if (!publishedWindow) {
        window.location.href = PUBLISHED_URL;
      }
      toast({
        title: 'Abra a versão publicada',
        description: 'A instalação só funciona fora do editor. Abrimos numa nova aba — clique em "Instalar app" lá.',
      });
      return;
    }
    if (isInstallable) {
      const ok = await installApp();
      if (ok) {
        toast({ title: 'Lume instalado!', description: 'Já pode abrir como aplicação.' });
        return;
      }
    }
    setOpen(true);
  };

  const dismiss = () => {
    try {
      // Hide for 7 days
      localStorage.setItem(DISMISS_KEY, String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    } catch {}
    setDismissed(true);
  };

  return (
    <>
      <div className="fixed z-[90] bottom-20 right-4 md:bottom-6 md:right-6 flex items-center gap-2">
        {isInIframe ? (
          <a
            href={PUBLISHED_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => toast({ title: 'Versão publicada', description: 'Na nova aba, clique em "Instalar app" para instalar o Lume.' })}
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-primary text-primary-foreground font-semibold shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-transform"
            aria-label="Abrir Lume publicado para instalar"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Abrir para instalar</span>
            <ExternalLink size={16} className="opacity-80" />
          </a>
        ) : (
          <button
            onClick={handleClick}
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-primary text-primary-foreground font-semibold shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-transform"
            aria-label="Instalar aplicação Lume"
          >
            <Download size={18} />
            <span className="hidden sm:inline">Instalar app</span>
            <Icon size={16} className="opacity-80" />
          </button>
        )}
        <button
          onClick={dismiss}
          className="w-8 h-8 rounded-full bg-background border border-border text-muted-foreground hover:text-foreground flex items-center justify-center shadow"
          aria-label="Dispensar"
          title="Dispensar por 7 dias"
        >
          <X size={14} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-4 bg-background/70 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-background border border-border rounded-3xl shadow-2xl p-6 space-y-4 animate-in slide-in-from-bottom"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Instalar Lume</h3>
                  <p className="text-xs text-muted-foreground">Use offline, no seu {isMobile ? 'telemóvel' : 'computador'}</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 text-muted-foreground hover:text-foreground">
                <X size={18} />
              </button>
            </div>

            <PlatformInstructions platform={platform} />

            {isInstallable && (
              <button
                onClick={async () => { const ok = await installApp(); if (ok) setOpen(false); }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition"
              >
                <Download size={18} /> Instalar agora
              </button>
            )}

            <button onClick={() => setOpen(false)} className="w-full text-sm text-muted-foreground hover:text-foreground py-2">
              Mais tarde
            </button>
          </div>
        </div>
      )}
    </>
  );
};

const PlatformInstructions: React.FC<{ platform: Platform }> = ({ platform }) => {
  const Step: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
    <li className="flex gap-3">
      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">{n}</span>
      <span className="text-sm text-foreground/90">{children}</span>
    </li>
  );

  if (platform === 'ios') {
    return (
      <ol className="space-y-2.5">
        <Step n={1}>Abra este site no <b>Safari</b>.</Step>
        <Step n={2}>Toque no botão <b>Partilhar</b> <Share size={14} className="inline -mt-0.5" /> na barra inferior.</Step>
        <Step n={3}>Escolha <b>"Adicionar ao Ecrã Principal"</b> <Plus size={14} className="inline -mt-0.5" />.</Step>
        <Step n={4}>Confirme em <b>"Adicionar"</b>. O Lume aparece como app.</Step>
      </ol>
    );
  }
  if (platform === 'android') {
    return (
      <ol className="space-y-2.5">
        <Step n={1}>Abra no <b>Chrome</b> (recomendado).</Step>
        <Step n={2}>Toque no menu <b>⋮</b> no canto superior direito.</Step>
        <Step n={3}>Escolha <b>"Instalar aplicação"</b> ou <b>"Adicionar ao ecrã principal"</b>.</Step>
        <Step n={4}>Confirme. O Lume passa a abrir como app nativo.</Step>
      </ol>
    );
  }
  if (platform === 'desktop-safari') {
    return (
      <ol className="space-y-2.5">
        <Step n={1}>No menu superior, clique em <b>Arquivo</b>.</Step>
        <Step n={2}>Escolha <b>"Adicionar ao Dock…"</b>.</Step>
        <Step n={3}>Confirme em <b>Adicionar</b>. O Lume abrirá como aplicação.</Step>
      </ol>
    );
  }
  if (platform === 'desktop-firefox') {
    return (
      <div className="text-sm text-muted-foreground space-y-2">
        <p>O Firefox no desktop não suporta instalação nativa de PWAs.</p>
        <p>Recomendamos usar <b>Chrome</b> ou <b>Edge</b> para instalar o Lume como aplicação. Funciona offline em qualquer navegador.</p>
      </div>
    );
  }
  // desktop chromium / other
  return (
    <ol className="space-y-2.5">
      <Step n={1}>Procure o ícone <b>⊕</b> à direita da barra de endereço.</Step>
      <Step n={2}>Ou abra o menu <b>⋮</b> → <b>"Instalar Lume…"</b>.</Step>
      <Step n={3}>Confirme em <b>Instalar</b>. O Lume abrirá numa janela própria.</Step>
    </ol>
  );
};

export default InstallAppButton;
