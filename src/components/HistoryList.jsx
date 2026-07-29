import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  History, Calendar, Clock, Gauge, Fuel, Edit2, Trash2, 
  ChevronDown, ChevronUp, DollarSign, Utensils, Info, Search 
} from 'lucide-react';

export default function HistoryList() {
  const { dailyEntries, deleteDailyEntry, setEditingEntry, setActiveTab, apps } = useApp();
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setActiveTab('daily-entry');
  };

  const handleDelete = (id, date) => {
    if (window.confirm(`Tem certeza que deseja excluir o registro do dia ${date}?`)) {
      deleteDailyEntry(id);
    }
  };

  const filteredEntries = dailyEntries.filter(entry => {
    if (!searchTerm) return true;
    const dateFormatted = entry.date.split('-').reverse().join('/');
    return dateFormatted.includes(searchTerm) || entry.date.includes(searchTerm);
  });

  if (dailyEntries.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center animate-fade-in space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
          <History className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-white font-heading">Histórico Vazio</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Você ainda não possui dias salvos no seu histórico. Lance sua jornada de hoje para começar o acompanhamento.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('daily-entry')}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all inline-flex items-center gap-2"
        >
          Lançar Novo Dia
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading flex items-center gap-2">
            <History className="w-6 h-6 text-emerald-400" />
            Histórico de Dias Trabalhados
          </h2>
          <p className="text-xs text-slate-400">
            Total de {dailyEntries.length} {dailyEntries.length === 1 ? 'jornada registrada' : 'jornadas registradas'}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por data..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs font-medium text-white placeholder-slate-500"
          />
        </div>
      </div>

      {/* History Items List */}
      <div className="space-y-3">
        {filteredEntries.map((entry) => {
          const isExpanded = expandedId === entry.id;
          const formattedDate = entry.date ? entry.date.split('-').reverse().join('/') : 'N/A';
          const gross = entry.totals?.grossRevenue || 0;
          const net = entry.totals?.netProfit || 0;
          const expensesTotal = entry.totals?.totalExpenses || 0;

          return (
            <div
              key={entry.id}
              className="glass-card rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-all overflow-hidden"
            >
              {/* Main Summary Bar */}
              <div
                onClick={() => toggleExpand(entry.id)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none bg-slate-900/40 hover:bg-slate-900/80"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col items-center justify-center text-emerald-400">
                    <Calendar className="w-5 h-5" />
                    <span className="text-[10px] font-bold mt-0.5">{formattedDate.slice(0, 5)}</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white font-heading">
                      {formattedDate}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5 text-blue-400" /> {entry.totalKm || 0} km
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> {(entry.netHours || 0).toFixed(1)}h
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Lucro Líquido</span>
                    <span className="text-lg font-black text-emerald-400 font-heading">
                      R$ {net.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-500 block">Bruto: R$ {gross.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEdit(entry); }}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Editar registro"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(entry.id, formattedDate); }}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                      title="Excluir registro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="p-1 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Accordion Expanded Details */}
              {isExpanded && (
                <div className="p-5 border-t border-slate-800/80 bg-slate-950/60 space-y-4 animate-fade-in">
                  {/* Apps Breakdown */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Faturamento por Aplicativo
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Object.entries(entry.appEarnings || {}).map(([appId, val]) => {
                        const num = parseFloat(val) || 0;
                        if (num <= 0) return null;
                        const appObj = apps.find(a => a.id === appId);
                        return (
                          <div key={appId} className="glass-card p-2.5 rounded-xl border border-slate-800 bg-slate-900/60">
                            <span className="text-[11px] font-bold text-slate-300 block">
                              {appObj ? appObj.name : appId}
                            </span>
                            <span className="text-sm font-extrabold text-emerald-400 font-heading">
                              R$ {num.toFixed(2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Turno e Custos Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="glass-card p-3 rounded-xl border border-slate-800">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> Detalhes do Turno
                      </h4>
                      <p className="text-xs text-slate-400">
                        Início: <strong className="text-white">{entry.startTime || 'N/A'}</strong> | 
                        Término: <strong className="text-white">{entry.endTime || 'N/A'}</strong>
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Pausa: <strong className="text-white">{entry.pauseMinutes || 0} min</strong> | 
                        Efetivas: <strong className="text-amber-400">{(entry.netHours || 0).toFixed(1)}h</strong>
                      </p>
                    </div>

                    <div className="glass-card p-3 rounded-xl border border-slate-800">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-purple-400" /> Combustível & Despesas
                      </h4>
                      <p className="text-xs text-slate-400">
                        Abastecido: <strong className="text-purple-300">R$ {(entry.fuelTotal || 0).toFixed(2)}</strong> ({entry.fuelType || 'Gasolina'})
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Outras despesas: <strong className="text-red-400">R$ {(expensesTotal - (entry.fuelTotal || 0)).toFixed(2)}</strong>
                      </p>
                    </div>
                  </div>

                  {/* KPIs Summary */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">R$/Hora</span>
                      <span className="text-sm font-bold text-amber-400">R$ {(entry.totals?.hourlyRate || 0).toFixed(2)}/h</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">Custo/Km</span>
                      <span className="text-sm font-bold text-red-400">R$ {(entry.totals?.costPerKm || 0).toFixed(2)}/km</span>
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-slate-400 block">Lucro/Km</span>
                      <span className="text-sm font-bold text-emerald-400">R$ {(entry.totals?.netPerKm || 0).toFixed(2)}/km</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
