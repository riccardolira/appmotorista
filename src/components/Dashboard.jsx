import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, DollarSign, Clock, Gauge, Award, Fuel, 
  Calendar, Layers, Filter, Sparkles, PieChartIcon, BarChart2
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

export default function Dashboard() {
  const { dailyEntries, apps } = useApp();
  const [periodFilter, setPeriodFilter] = useState('all'); // 'all', '7days', 'month'

  // Filter entries based on selected timeframe
  const filterEntries = () => {
    if (periodFilter === 'all') return dailyEntries;
    const now = new Date();
    return dailyEntries.filter(e => {
      const entryDate = new Date(e.date);
      if (periodFilter === '7days') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return entryDate >= oneWeekAgo;
      }
      if (periodFilter === 'month') {
        return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  const filteredEntries = filterEntries();

  // Helper to compute effective fuel cost for any entry (including legacy entries)
  const getEntryEffectiveFuel = (e) => {
    if (e.effectiveFuelCost && e.effectiveFuelCost > 0) return e.effectiveFuelCost;
    const fuelTotal = parseFloat(e.fuelTotal) || 0;
    if (fuelTotal > 0) return fuelTotal;
    
    // Fallback: calculate theoretical fuel cost from km & car avg
    const km = parseFloat(e.totalKm) || 0;
    const avg = parseFloat(e.carAvgKml) || 11.5;
    const price = parseFloat(e.fuelPrice) || 5.89;
    return (km > 0 && avg > 0) ? ((km / avg) * price) : 0;
  };

  const getEntryExpenses = (e) => {
    const addExpenses = Object.values(e.expenses || {}).reduce((acc, curr) => acc + (parseFloat(curr) || 0), 0);
    return getEntryEffectiveFuel(e) + addExpenses;
  };

  // Aggregate totals
  const totalGross = filteredEntries.reduce((acc, e) => acc + (e.totals?.grossRevenue || 0), 0);
  const totalExpenses = filteredEntries.reduce((acc, e) => acc + getEntryExpenses(e), 0);
  const totalNet = totalGross - totalExpenses;
  const totalKm = filteredEntries.reduce((acc, e) => acc + (e.totalKm || 0), 0);
  const totalHours = filteredEntries.reduce((acc, e) => acc + (e.netHours || 0), 0);
  const totalDays = filteredEntries.length;

  const avgHourlyRate = totalHours > 0 ? (totalNet / totalHours) : 0;
  const avgCostPerKm = totalKm > 0 ? (totalExpenses / totalKm) : 0;
  const avgNetPerKm = totalKm > 0 ? (totalNet / totalKm) : 0;
  const avgMargin = totalGross > 0 ? ((totalNet / totalGross) * 100) : 0;

  // Breakdown by App
  const appRevenueMap = {};
  apps.forEach(app => { appRevenueMap[app.id] = 0; });

  filteredEntries.forEach(entry => {
    if (entry.appEarnings) {
      Object.entries(entry.appEarnings).forEach(([appId, val]) => {
        const num = parseFloat(val) || 0;
        if (!appRevenueMap[appId]) appRevenueMap[appId] = 0;
        appRevenueMap[appId] += num;
      });
    }
  });

  // Pie Chart Data (Apps Distribution)
  const pieData = {
    labels: Object.keys(appRevenueMap).map(id => {
      const found = apps.find(a => a.id === id);
      return found ? found.name : id;
    }),
    datasets: [
      {
        data: Object.values(appRevenueMap),
        backgroundColor: Object.keys(appRevenueMap).map(id => {
          const found = apps.find(a => a.id === id);
          return found ? found.color : '#10b981';
        }),
        borderWidth: 2,
        borderColor: '#0f172a'
      }
    ]
  };

  // Bar Chart Data (Last Days Trend)
  const sortedEntries = [...filteredEntries].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-7);
  const barData = {
    labels: sortedEntries.map(e => e.date.split('-').slice(1).join('/')),
    datasets: [
      {
        label: 'Faturamento Bruto',
        data: sortedEntries.map(e => e.totals?.grossRevenue || 0),
        backgroundColor: '#10b981',
        borderRadius: 6
      },
      {
        label: 'Lucro Líquido',
        data: sortedEntries.map(e => (e.totals?.grossRevenue || 0) - getEntryExpenses(e)),
        backgroundColor: '#3b82f6',
        borderRadius: 6
      }
    ]
  };

  if (dailyEntries.length === 0) {
    return (
      <div className="glass-card p-12 rounded-3xl border border-slate-800 text-center max-w-xl mx-auto space-y-4 my-8">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <TrendingUp className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white font-heading">Nenhum dado para o Dashboard</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Lance seu primeiro dia de trabalho para liberar gráficos e estatísticas completas de lucros e custos por km.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 animate-fade-in">
      {/* Filter Bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">Período de Análise:</span>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setPeriodFilter('7days')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${periodFilter === '7days' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Últimos 7 dias
          </button>

          <button
            onClick={() => setPeriodFilter('month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${periodFilter === 'month' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Este Mês
          </button>

          <button
            onClick={() => setPeriodFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${periodFilter === 'all' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Todo o Histórico
          </button>
        </div>
      </div>

      {/* Main KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-slate-900 to-emerald-950/30 relative overflow-hidden glow-emerald">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block mb-1">
            Lucro Líquido Real
          </span>
          <span className="text-3xl font-black text-white font-heading">
            R$ {totalNet.toFixed(2)}
          </span>
          <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Bruto: R$ {totalGross.toFixed(2)}</span>
            <span className="text-emerald-400 font-bold">{avgMargin.toFixed(1)}% margem</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-slate-900/80">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block mb-1">
            Média de Ganhos / Hora
          </span>
          <span className="text-2xl font-black text-amber-400 font-heading">
            R$ {avgHourlyRate.toFixed(2)}/h
          </span>
          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
            Total {totalHours.toFixed(1)}h em {totalDays} dias trabalhados
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-red-500/30 bg-slate-900/80">
          <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-1">
            Custo Médio por KM
          </span>
          <span className="text-2xl font-black text-red-400 font-heading">
            R$ {avgCostPerKm.toFixed(2)}/km
          </span>
          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
            Despesas Totais: R$ {totalExpenses.toFixed(2)}
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-blue-500/30 bg-slate-900/80">
          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-1">
            Lucro por KM Rodado
          </span>
          <span className="text-2xl font-black text-blue-400 font-heading">
            R$ {avgNetPerKm.toFixed(2)}/km
          </span>
          <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
            Total {totalKm} km rodados
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart: Revenue by App */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white font-heading">Divisão do Faturamento por App</h3>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Pie data={pieData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 } } } } }} />
          </div>
        </div>

        {/* Bar Chart: Daily Trend */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white font-heading">Evolução dos Últimos Dias (R$)</h3>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 } } } }, scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }} />
          </div>
        </div>
      </div>
    </div>
  );
}
