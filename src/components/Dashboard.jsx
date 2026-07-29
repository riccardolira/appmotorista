import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, DollarSign, Fuel, Gauge, Clock, Calendar, 
  Award, PieChart as PieChartIcon, BarChart3, AlertCircle, PlusCircle 
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement
);

export default function Dashboard() {
  const { dailyEntries, apps, setActiveTab } = useApp();
  const [periodFilter, setPeriodFilter] = useState('all'); // 'all', 'month', 'week', 'today'

  // Filter entries based on selected period
  const filterEntries = () => {
    if (!dailyEntries || dailyEntries.length === 0) return [];
    
    const now = new Date();
    return dailyEntries.filter(entry => {
      const entryDate = new Date(entry.date + 'T00:00:00');
      if (periodFilter === 'today') {
        return entryDate.toDateString() === now.toDateString();
      }
      if (periodFilter === 'week') {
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

  // Aggregate totals
  const totalGross = filteredEntries.reduce((acc, e) => acc + (e.totals?.grossRevenue || 0), 0);
  const totalExpenses = filteredEntries.reduce((acc, e) => acc + (e.totals?.totalExpenses || 0), 0);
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
      Object.entries(entry.appEarnings).forEach(([appId, amount]) => {
        const val = parseFloat(amount) || 0;
        if (!appRevenueMap[appId]) appRevenueMap[appId] = 0;
        appRevenueMap[appId] += val;
      });
    }
  });

  // Most profitable app
  let topAppId = null;
  let topAppRevenue = 0;
  Object.entries(appRevenueMap).forEach(([id, rev]) => {
    if (rev > topAppRevenue) {
      topAppRevenue = rev;
      topAppId = id;
    }
  });
  const topAppObj = apps.find(a => a.id === topAppId);

  // Doughnut Chart Data (Revenue by App)
  const doughnutData = {
    labels: apps.map(a => a.name),
    datasets: [
      {
        data: apps.map(a => appRevenueMap[a.id] || 0),
        backgroundColor: apps.map(a => a.color || '#3b82f6'),
        borderColor: '#0f172a',
        borderWidth: 2,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 11 },
          padding: 15
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => ` R$ ${context.parsed.toFixed(2)}`
        }
      }
    }
  };

  // Bar Chart Data (Daily Evolution)
  const sortedEntries = [...filteredEntries].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-10);
  const barData = {
    labels: sortedEntries.map(e => e.date.split('-').slice(1).reverse().join('/')),
    datasets: [
      {
        label: 'Faturamento Bruto',
        data: sortedEntries.map(e => e.totals?.grossRevenue || 0),
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderRadius: 6,
      },
      {
        label: 'Lucro Líquido',
        data: sortedEntries.map(e => e.totals?.netProfit || 0),
        backgroundColor: 'rgba(34, 197, 94, 0.85)',
        borderRadius: 6,
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
      }
    },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { display: false } },
      y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.05)' } }
    }
  };

  if (dailyEntries.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center animate-fade-in space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <BarChart3 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-white font-heading">Nenhum registro encontrado</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Faça seu primeiro lançamento diário para visualizar gráficos de rentabilidade, médias de ganho por hora e custos por km.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('daily-entry')}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all inline-flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Fazer Lançamento Agora
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12 animate-fade-in">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
            Dashboard & Inteligência Financeira
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Análise consolidada do seu desempenho nas ruas ({totalDays} {totalDays === 1 ? 'dia registrado' : 'dias registrados'})
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          {[
            { id: 'all', label: 'Tudo' },
            { id: 'month', label: 'Este Mês' },
            { id: 'week', label: '7 Dias' },
            { id: 'today', label: 'Hoje' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setPeriodFilter(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                periodFilter === item.id
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Gross Revenue Card */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Faturamento Bruto</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3 font-heading">
            R$ {totalGross.toFixed(2)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Total arrecadado nos apps</span>
        </div>

        {/* Total Expenses Card */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Despesas & Combustível</span>
            <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center">
              <Fuel className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-red-400 mt-3 font-heading">
            R$ {totalExpenses.toFixed(2)}
          </p>
          <span className="text-[11px] text-slate-400 mt-1 block">Combustível + custos diários</span>
        </div>

        {/* Net Profit Card */}
        <div className="glass-card p-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 glow-emerald relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Lucro Líquido Real</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/30 text-emerald-300 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-emerald-400 mt-3 font-heading">
            R$ {totalNet.toFixed(2)}
          </p>
          <span className="text-[11px] text-emerald-300/80 mt-1 block">Margem média: {avgMargin.toFixed(1)}%</span>
        </div>
      </div>

      {/* Secondary Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
            <Clock className="w-4 h-4" /> Média R$/Hora
          </div>
          <p className="text-xl font-bold text-white mt-2 font-heading">R$ {avgHourlyRate.toFixed(2)}/h</p>
          <span className="text-[10px] text-slate-400">{totalHours.toFixed(1)}h totais</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold">
            <Gauge className="w-4 h-4" /> Média R$/Km Rodado
          </div>
          <p className="text-xl font-bold text-white mt-2 font-heading">R$ {avgNetPerKm.toFixed(2)}/km</p>
          <span className="text-[10px] text-slate-400">{totalKm} km rodados</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
            <Fuel className="w-4 h-4" /> Custo Médio / Km
          </div>
          <p className="text-xl font-bold text-white mt-2 font-heading">R$ {avgCostPerKm.toFixed(2)}/km</p>
          <span className="text-[10px] text-slate-400">Gasto de rodagem</span>
        </div>

        <div className="glass-card p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold">
            <Award className="w-4 h-4" /> Top Aplicativo
          </div>
          <p className="text-lg font-bold text-white mt-2 font-heading truncate">
            {topAppObj ? topAppObj.name : 'N/A'}
          </p>
          <span className="text-[10px] text-slate-400">
            {topAppRevenue > 0 ? `R$ ${topAppRevenue.toFixed(2)}` : 'Sem dados'}
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Doughnut Chart: App Share */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-emerald-400" />
              Distribuição por Aplicativo
            </h3>
            <p className="text-xs text-slate-400">Qual aplicativo rende mais para você</p>
          </div>
          <div className="h-64 relative">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Bar Chart: Daily Profit Trend */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-400" />
              Evolução dos Últimos Dias
            </h3>
            <p className="text-xs text-slate-400">Faturamento Bruto vs Lucro Líquido</p>
          </div>
          <div className="h-64 relative">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
