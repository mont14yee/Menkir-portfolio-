import { useState, useEffect, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PlatformKind = 'android' | 'ios' | 'desktop';
export type InstallStatus = 'idle' | 'prompting' | 'installed' | 'dismissed' | 'manual-guide';

// Global capture so beforeinstallprompt is preserved across route transitions
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<(prompt: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    listeners.forEach((cb) => cb(globalDeferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    listeners.forEach((cb) => cb(null));
  });
}

function detectPlatform(): PlatformKind {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'desktop';
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as { standalone?: boolean }).standalone)
  );
}

function isInsideIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => globalDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => isRunningStandalone());
  const [installStatus, setInstallStatus] = useState<InstallStatus>(() =>
    isRunningStandalone() ? 'installed' : 'idle'
  );
  const [platform] = useState<PlatformKind>(() => detectPlatform());
  const [inIframe] = useState<boolean>(() => isInsideIframe());

  useEffect(() => {
    const handleUpdate = (prompt: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(prompt);
      if (isRunningStandalone()) {
        setIsInstalled(true);
        setInstallStatus('installed');
      }
    };
    listeners.add(handleUpdate);

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallStatus('installed');
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      listeners.delete(handleUpdate);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async (): Promise<InstallStatus> => {
    if (isRunningStandalone() || isInstalled) {
      setInstallStatus('installed');
      return 'installed';
    }

    if (deferredPrompt) {
      try {
        setInstallStatus('prompting');
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          globalDeferredPrompt = null;
          setDeferredPrompt(null);
          setIsInstalled(true);
          setInstallStatus('installed');
          return 'installed';
        } else {
          setInstallStatus('dismissed');
          return 'dismissed';
        }
      } catch {
        setInstallStatus('manual-guide');
        return 'manual-guide';
      }
    }

    setInstallStatus('manual-guide');
    return 'manual-guide';
  }, [deferredPrompt, isInstalled]);

  return {
    canNativePrompt: Boolean(deferredPrompt),
    isInstalled,
    installStatus,
    setInstallStatus,
    platform,
    inIframe,
    triggerInstall,
  };
}
