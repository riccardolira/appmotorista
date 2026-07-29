import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  History, Calendar, Trash2, Edit3, ChevronDown, ChevronUp, 
  Search, CarFront, DollarSign, Clock, Fuel, Gauge, Calculator
} from 'lucide-react';

export default function HistoryList() {
  const { dailyEntries, deleteDailyEntry, setEditingEntry, setActiveTab, apps } = useApp();
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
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
    return entry.date.includes(searchTerm);
  });

  const getAppName = (appId) => {
    const found = apps.find(a => a.id === appId);
    return found ? found.name : appId;
  };

  if (dailyEntries.length === 0) {
    return (
      <div className="glass-card p-12 rounded-3xl border border-slate-800 text-center max-w-xl mx-auto space-y-4 my-8">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <History className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white font-heading">Nenhum registro encontrado</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Você ainda não lançou nenhuma jornada diária. Clique em "Lançar Dia" para começar.
        </p>
        <button
          onClick={() => setActiveTab('daily-entry')}
          className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all"
        >
          Fazer Primeiro Lançamento
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 animate-fade-in">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-400" />
            Histórico de Jornadas ({filteredEntries.length})
          </h2>
          <p className="text-xs text-slate-400">Consulte, edite ou exclua lançamentos passados</p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por data (AAAA-MM-DD)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl glass-input text-xs text-white"
          />
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-3">
        {filteredEntries.map((entry) => {
          const isExpanded = expandedId === entry.id;
          const gross = entry.totals?.grossRevenue || 0;
          const expensesTotal = entry.totals?.totalExpenses || 0;
          const netProfit = entry.totals?.netProfit || (gross - expensesTotal);

          // Effective fuel cost calculation for precision display
          const effectiveFuel = (entry.effectiveFuelCost && entry.effectiveFuelCost > 0)
            ? entry.effectiveFuelCost
            : (entry.fuelTotal && entry.fuelTotal > 0)
            ? entry.fuelTotal
            : ((entry.totalKm || 0) / (entry.carAvgKml || 11.5)) * (entry.fuelPrice || 5.89);

          // Additional expenses sum
          const additionalExpenses = Object.values(entry.expenses || {}).reduce((acc, curr) => acc + (parseFloat(curr) || 0), 0);

          return (
            <div
              key={entry.id}
              className="glass-card rounded-2xl border border-slate-800 transition-all overflow-hidden bg-slate-900/70 hover:border-slate-700"
            >
              {/* Summary Header */}
              <div
                onClick={() => toggleExpand(entry.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex flex-col items-center justify-center text-slate-300 shrink-0">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white font-heading">{entry.date}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-medium">
                        {entry.netHours ? `${entry.netHours.toFixed(1)}h` : 'Turno'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {entry.totalKm ? `${entry.totalKm} km rodados` : 'Km não informado'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Lucro Líquido</span>
                    <span className="text-base sm:text-lg font-black text-emerald-400 font-heading">
                      R$ {netProfit.toFixed(2)}
                    </span>
                  </div>

                  <button className="p-1 rounded-lg text-slate-400 hover:text-white">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Expanded Details Accordion */}
              {isExpanded && (
                <div className="px-4 pb-5 pt-2 border-t border-slate-800/80 space-y-4 bg-slate-950/40 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* App Earnings Breakdown */}
                    <div className="glass-card p-3 rounded-xl border border-slate-800">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Ganhos por App
                      </h4>
                      <div className="space-y-1">
                        {entry.appEarnings && Object.entries(entry.appEarnings).map(([appId, val]) => {
                          const num = parseFloat(val) || 0;
                          if (num <= 0) return null;
                          return (
                            <div key={appId} className="flex justify-between text-xs">
                              <span className="text-slate-400">{getAppName(appId)}</span>
                              <strong className="text-white">R$ {num.toFixed(2)}</strong>
                            </div>
                          );
                        })}
                        <div className="pt-1 border-t border-slate-800 flex justify-between text-xs font-bold">
                          <span className="text-emerald-400">Bruto Total:</span>
                          <span className="text-emerald-400">R$ {gross.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Work Shift */}
                    <div className="glass-card p-3 rounded-xl border border-slate-800">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> Turno & Horários
                      </h4>
                      <p className="text-xs text-slate-400">Horário: <strong className="text-white">{entry.startTime || '--'} às {entry.endTime || '--'}</strong></p>
                      <p className="text-xs text-slate-400 mt-0.5">Pausa: <strong className="text-white">{entry.pauseMinutes || 0} min</strong></p>
                      <p className="text-xs text-slate-400 mt-0.5">Média Carro: <strong className="text-blue-400">{entry.carAvgKml || 11.5} km/L</strong></p>
                    </div>

                    {/* Fuel & Expenses Breakdown */}
                    <div className="glass-card p-3 rounded-xl border border-slate-800">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Fuel className="w-3.5 h-3.5 text-purple-400" /> Combustível & Despesas
                      </h4>
                      <p className="text-xs text-slate-400">
                        Custo Combustível: <strong className="text-purple-300">R$ {effectiveFuel.toFixed(2)}</strong> ({entry.fuelType || 'Gasolina'})
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Outras despesas: <strong className="text-red-400">R$ {additionalExpenses.toFixed(2)}</strong>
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

                  {/* Edit / Delete Buttons */}
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => handleEdit(entry)}
                      className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold hover:bg-blue-500/30 transition-all flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Editar
                    </button>
                    <button
                      onClick={() => handleDelete(entry.id, entry.date)}
                      className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold hover:bg-red-500/30 transition-all flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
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
