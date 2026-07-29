import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Plus, Sparkles, Check } from 'lucide-react';

const PRESET_COLORS = [
  '#22c55e', '#3b82f6', '#eab308', '#ec4899', '#a855f7', 
  '#06b6d4', '#f97316', '#ef4444', '#64748b', '#14b8a6'
];

export default function AddAppModal({ isOpen, onClose }) {
  const { addApp } = useApp();
  const [appName, setAppName] = useState('');
  const [selectedColor, setSelectedColor] = useState('#22c55e');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!appName.trim()) {
      setError('Por favor, digite o nome do aplicativo.');
      return;
    }

    addApp({
      name: appName.trim(),
      color: selectedColor
    });

    setAppName('');
    setSelectedColor('#22c55e');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-modal w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-700/60 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white font-heading">Adicionar Novo Aplicativo</h3>
            <p className="text-xs text-slate-400">Cadastre um app personalizado para controlar seus ganhos</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Nome do App
            </label>
            <input
              type="text"
              placeholder="Ex: Maxim, Borzo, Cornershop, App Local..."
              value={appName}
              onChange={(e) => {
                setAppName(e.target.value);
                if (error) setError('');
              }}
              className="w-full px-4 py-3 rounded-xl glass-input text-white placeholder-slate-500 text-sm"
              autoFocus
            />
            {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
              Cor do Cartão
            </label>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all ring-offset-2 ring-offset-slate-900"
                  style={{ 
                    backgroundColor: color,
                    boxShadow: selectedColor === color ? `0 0 12px ${color}` : 'none'
                  }}
                >
                  {selectedColor === color && <Check className="w-5 h-5 text-slate-950 font-bold" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Adicionar App
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
