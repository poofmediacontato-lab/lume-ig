import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Capture the event even if it fires before any component mounts
let cachedPrompt: BeforeInstallPromptEvent | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    cachedPrompt = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new CustomEvent('lume:installable'));
  });
  window.addEventListener('appinstalled', () => {
    cachedPrompt = null;
  });
}

export const isInIframe = (() => {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

export const usePWA = () => {
  const [isInstallable, setIsInstallable] = useState<boolean>(!!cachedPrompt);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    const sync = () => setIsInstallable(!!cachedPrompt);
    sync();

    const handleInstallable = () => setIsInstallable(true);
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      cachedPrompt = null;
    };

    window.addEventListener('lume:installable', handleInstallable);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('lume:installable', handleInstallable);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (isInIframe) return false;
    if (!cachedPrompt) return false;
    try {
      await cachedPrompt.prompt();
      const { outcome } = await cachedPrompt.userChoice;
      if (outcome === 'accepted') {
        cachedPrompt = null;
        setIsInstallable(false);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  };

  return { isInstallable, isInstalled, installApp, isInIframe };
};
