import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Download, Upload, ShieldCheck, FileJson, CheckCircle2, AlertCircle } from 'lucide-react';

export default function BackupModal({ isOpen, onClose }) {
  const { exportData, importData } = useApp();
  const [importStatus, setImportStatus] = useState(null);

  if (!isOpen) return null;

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = importData(event.target.result);
      setImportStatus(res);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-modal w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-700/60 relative space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white font-heading">Backup & Segurança</h3>
            <p className="text-xs text-slate-400">Guarde seus relatórios ou restaure dados salvos</p>
          </div>
        </div>

        {/* Export Card */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Download className="w-4 h-4 text-emerald-400" />
            Exportar Backup (Download)
          </div>
          <p className="text-xs text-slate-400">
            Baixe um arquivo JSON com todo o histórico dos seus dias rodados e aplicativos cadastrados.
          </p>
          <button
            onClick={exportData}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Baixar Arquivo de Backup
          </button>
        </div>

        {/* Import Card */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Upload className="w-4 h-4 text-blue-400" />
            Restaurar Backup (Importar)
          </div>
          <p className="text-xs text-slate-400">
            Selecione um arquivo de backup em seu celular/computador para restaurar seus registros.
          </p>
          
          <label className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-700">
            <FileJson className="w-4 h-4 text-blue-400" />
            Selecionar Arquivo JSON
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {importStatus && (
            <div className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${importStatus.success ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
              {importStatus.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
              {importStatus.message}
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
