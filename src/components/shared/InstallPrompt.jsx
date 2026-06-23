import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Hide if already running as an installed app
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (isStandalone) return;

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    const onInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-24 md:pb-6">
      <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-signal/20 bg-base/95 p-4 shadow-2xl backdrop-blur">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-signal/15">
          <Download className="h-5 w-5 text-signal" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">Install LifePilot</p>
          <p className="truncate text-xs text-white/60">
            Add to your home screen for the full app experience.
          </p>
        </div>
        <button
          onClick={handleInstall}
          className="shrink-0 rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-base transition-opacity hover:opacity-90"
        >
          Install
        </button>
        <button
          onClick={() => setVisible(false)}
          aria-label="Dismiss install prompt"
          className="shrink-0 rounded-lg p-1.5 text-white/50 transition-colors hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
