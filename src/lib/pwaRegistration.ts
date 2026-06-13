const APP_SW_PATH = '/sw.js';

const isIframe = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

const isLovablePreviewHost = (hostname: string) => {
  return (
    hostname.startsWith('id-preview--') ||
    hostname.startsWith('preview--') ||
    hostname === 'lovableproject.com' ||
    hostname.endsWith('.lovableproject.com') ||
    hostname === 'lovableproject-dev.com' ||
    hostname.endsWith('.lovableproject-dev.com') ||
    hostname === 'beta.lovable.dev' ||
    hostname.endsWith('.beta.lovable.dev')
  );
};

const unregisterAppServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => new URL(registration.active?.scriptURL || registration.installing?.scriptURL || registration.waiting?.scriptURL || '', window.location.origin).pathname === APP_SW_PATH)
      .map((registration) => registration.unregister()),
  );
};

const addManifestLink = () => {
  if (document.querySelector('link[rel="manifest"]')) return;
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = '/manifest.webmanifest';
  document.head.appendChild(link);
};

export const registerPWA = async () => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  const shouldRefuseRegistration =
    !import.meta.env.PROD ||
    isIframe() ||
    isLovablePreviewHost(window.location.hostname) ||
    new URLSearchParams(window.location.search).get('sw') === 'off';

  if (shouldRefuseRegistration) {
    await unregisterAppServiceWorker();
    return;
  }

  addManifestLink();

  const registerServiceWorker = () => {
    navigator.serviceWorker.register(APP_SW_PATH).catch(() => undefined);
  };

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
};