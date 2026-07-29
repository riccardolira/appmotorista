import React from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Trash2, ShieldCheck } from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function ManageAppsModal({ onOpenAddApp }) {
  const { apps, deleteApp } = useApp();

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-6 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading flex items-center gap-2">
            <img src={logoImg} alt="Logo" className="w-7 h-7 rounded-lg object-contain" />
            Meus Aplicativos Cadastrados
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gerencie os aplicativos que aparecem na sua tela de lançamento diário
          </p>
        </div>

        <button
          onClick={onOpenAddApp}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Adicionar Novo App
        </button>
      </div>

      {/* Grid of registered apps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {apps.map((app) => (
          <div
            key={app.id}
            className="glass-card p-5 rounded-2xl border border-slate-800 relative overflow-hidden flex flex-col justify-between"
          >
            <div 
              className="absolute top-0 left-0 w-full h-1"
              style={{ backgroundColor: app.color }}
            />

            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-slate-950 font-heading text-lg"
                  style={{ backgroundColor: app.color }}
                >
                  {app.name.slice(0, 1)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">{app.name}</h3>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    {app.isDefault ? (
                      <span className="text-blue-400 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Padrão
                      </span>
                    ) : (
                      <span className="text-emerald-400">Personalizado</span>
                    )}
                  </span>
                </div>
              </div>

              {!app.isDefault && (
                <button
                  onClick={() => {
                    if (window.confirm(`Deseja remover o app ${app.name}?`)) {
                      deleteApp(app.id);
                    }
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                  title="Remover aplicativo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Status: <strong className="text-emerald-400">Ativo</strong></span>
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: app.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
