import React, { useMemo, useState } from 'react';
import { Download, Monitor, Check, WifiOff, Info, X } from 'lucide-react';
import { usePWA } from '@/hooks/usePWA';
import { useToast } from '@/hooks/use-toast';

type Browser = 'chrome' | 'edge' | 'safari' | 'firefox' | 'other';

function detectBrowser(): Browser {
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('edg/')) return 'edge';
  if (ua.includes('chrome') && !ua.includes('edg/')) return 'chrome';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'safari';
  if (ua.includes('firefox')) return 'firefox';
  return 'other';
}

const INSTRUCTIONS: Record<Browser, { title: string; steps: string[] }> = {
  chrome: {
    title: 'Como instalar no Google Chrome',
    steps: [
      'Clique no ícone de instalação (⊕) à direita da barra de endereço.',
      'Ou abra o menu ⋮ → "Instalar Lume…" / "Instalar aplicação".',
      'Confirme em "Instalar". O Lume abrirá como app no seu PC.',
    ],
  },
  edge: {
    title: 'Como instalar no Microsoft Edge',
    steps: [
      'Clique no ícone de aplicação (⊞) na barra de endereço.',
      'Ou abra o menu … → "Aplicações" → "Instalar este site como aplicação".',
      'Confirme em "Instalar".',
    ],
  },
  safari: {
    title: 'Como instalar no Safari (macOS)',
    steps: [
      'No menu superior, clique em Arquivo → "Adicionar ao Dock…".',
      'Confirme o nome e clique em "Adicionar".',
      'O Lume aparecerá no Dock e abrirá como aplicação.',
    ],
  },
  firefox: {
    title: 'Firefox',
    steps: [
      'O Firefox no desktop não suporta instalação de PWAs nativamente.',
      'Recomendamos usar Chrome ou Edge para instalar o Lume como app.',
      'Ainda assim, o Lume funciona offline após o primeiro carregamento neste navegador.',
    ],
  },
  other: {
    title: 'Como instalar',
    steps: [
      'Procure no menu do navegador por "Instalar aplicação" ou "Adicionar ao ambiente de trabalho".',
      'Em navegadores baseados em Chromium aparece um ícone ⊕ na barra de endereço.',
      'Depois de instalado, o Lume abre numa janela própria, funciona offline e sincroniza quando voltar a ter ligação.',
    ],
  },
};

const DesktopInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, installApp } = usePWA();
  const { toast } = useToast();
  const [showHelp, setShowHelp] = useState(false);
  const browser = useMemo(detectBrowser, []);
  const guide = INSTRUCTIONS[browser];

  const handleInstall = async () => {
    const ok = await installApp();
    if (ok) {
      toast({
        title: 'Lume instalado!',
        description: 'Agora abre como aplicação e funciona sem internet.',
      });
    } else {
      // Browser não disparou o prompt — mostra instruções manuais
      setShowHelp(true);
    }
  };

  return (
    <div className="glass rounded-2xl border border-border p-5 md:p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Monitor size={22} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Instalar o Lume no seu computador</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Tenha o Lume como aplicação no desktop e use mesmo <span className="font-medium text-foreground">sem internet</span>. Os dados ficam guardados localmente e sincronizam quando voltar a ficar online.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
              <WifiOff size={13} className="text-primary" />
              <span>Funciona offline após a primeira abertura</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isInstalled ? (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/10 text-green-600 text-sm font-medium">
              <Check size={16} /> Instalado
            </div>
          ) : (
            <>
              <button
                onClick={handleInstall}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition shadow-md shadow-primary/20"
              >
                <Download size={16} /> {isInstallable ? 'Instalar agora' : 'Como instalar'}
              </button>
              <button
                onClick={() => setShowHelp((v) => !v)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-semibold hover:bg-secondary/50 transition"
                aria-expanded={showHelp}
              >
                <Info size={16} /> Instruções
              </button>
            </>
          )}
        </div>
      </div>

      {showHelp && !isInstalled && (
        <div className="relative rounded-xl border border-border bg-secondary/40 p-4">
          <button
            onClick={() => setShowHelp(false)}
            className="absolute top-2 right-2 p-1 rounded-md hover:bg-background/60 text-muted-foreground"
            aria-label="Fechar instruções"
          >
            <X size={14} />
          </button>
          <p className="text-sm font-semibold text-foreground mb-2">{guide.title}</p>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
            {guide.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground mt-3">
            Depois de instalado, o Lume aparece no menu de aplicações do seu PC e funciona offline.
          </p>
        </div>
      )}
    </div>
  );
};

export default DesktopInstallBanner;
