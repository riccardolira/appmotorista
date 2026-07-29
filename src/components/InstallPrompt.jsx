import React, { useState, useEffect } from 'react';
import { Download, Share, PlusSquare, X, Smartphone, CheckCircle } from 'lucide-react';

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if already running in standalone mode (installed PWA)
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
      setIsInstalled(true);
      return;
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Handle Android beforeinstallprompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Show prompt for iOS if not installed
    if (isIosDevice && !window.navigator.standalone) {
      setShowPrompt(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (isInstalled || !showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 animate-fade-in max-w-md mx-auto">
      <div className="glass-card p-4 rounded-2xl border border-emerald-500/40 bg-slate-900/95 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <button
          onClick={() => setShowPrompt(false)}
          className="absolute top-3 right-3 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20 shrink-0">
            <Smartphone className="w-6 h-6 font-bold" />
          </div>

          <div className="flex-1 pr-6">
            <h4 className="text-sm font-bold text-white font-heading flex items-center gap-1.5">
              Instalar o ControlDriver
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-tight">
              Adicione à Tela de Início para usar como um app nativo no celular!
            </p>
          </div>
        </div>

        {/* Action button / iOS Instructions */}
        <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between">
          {isIOS ? (
            <div className="text-[11px] text-emerald-300 flex items-center gap-2 bg-emerald-500/10 px-3 py-2 rounded-xl w-full">
              <Share className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Toque em <strong>Compartilhar</strong> e selecione <strong>"Adicionar à Tela de Início"</strong></span>
            </div>
          ) : (
            <button
              onClick={handleInstallClick}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Instalar App na Tela Inicial
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
