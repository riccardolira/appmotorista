import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  DollarSign, Gauge, Clock, Fuel, Utensils, ShieldAlert, Car, 
  Sparkles, PlusCircle, CheckCircle2, ChevronRight, Calculator, RefreshCw, Layers
} from 'lucide-react';

export default function DailyEntryForm({ onOpenAddApp }) {
  const { apps, saveDailyEntry, editingEntry, setEditingEntry } = useApp();

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [appEarnings, setAppEarnings] = useState({});
  const [totalKm, setTotalKm] = useState('');
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('18:00');
  const [pauseMinutes, setPauseMinutes] = useState('60');

  // Fuel & Expenses + Car Average Consumption (km/L)
  const [carAvgKml, setCarAvgKml] = useState('11.5'); // Média do Carro
  const [fuelType, setFuelType] = useState('gasolina');
  const [fuelPrice, setFuelPrice] = useState('5.89');
  const [fuelTotal, setFuelTotal] = useState('');
  
  // Additional Expenses
  const [expenses, setExpenses] = useState({
    alimentacao: '',
    pedagio: '',
    lavaCarro: '',
    estacionamento: '',
    outros: ''
  });

  const [activeStep, setActiveStep] = useState(1); // 1: Apps, 2: Turno e Custos, 3: Resumo
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load editing entry if present
  useEffect(() => {
    if (editingEntry) {
      setDate(editingEntry.date || new Date().toISOString().split('T')[0]);
      setAppEarnings(editingEntry.appEarnings || {});
      setTotalKm(editingEntry.totalKm ? String(editingEntry.totalKm) : '');
      setStartTime(editingEntry.startTime || '06:00');
      setEndTime(editingEntry.endTime || '18:00');
      setPauseMinutes(editingEntry.pauseMinutes ? String(editingEntry.pauseMinutes) : '60');
      setCarAvgKml(editingEntry.carAvgKml ? String(editingEntry.carAvgKml) : '11.5');
      setFuelType(editingEntry.fuelType || 'gasolina');
      setFuelPrice(editingEntry.fuelPrice ? String(editingEntry.fuelPrice) : '5.89');
      setFuelTotal(editingEntry.fuelTotal ? String(editingEntry.fuelTotal) : '');
      setExpenses(editingEntry.expenses || { alimentacao: '', pedagio: '', lavaCarro: '', estacionamento: '', outros: '' });
    }
  }, [editingEntry]);

  // Handle app earning change
  const handleAppEarningChange = (appId, val) => {
    setAppEarnings(prev => ({
      ...prev,
      [appId]: val
    }));
  };

  // Gross Revenue calculation
  const grossRevenue = Object.values(appEarnings).reduce((acc, curr) => {
    const num = parseFloat(curr) || 0;
    return acc + num;
  }, 0);

  // Calculate Net Working Hours
  const calculateNetHours = () => {
    if (!startTime || !endTime) return 0;
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);

    let startTotal = startH * 60 + startM;
    let endTotal = endH * 60 + endM;

    if (endTotal < startTotal) {
      // Overnight shift
      endTotal += 24 * 60;
    }

    const pause = parseInt(pauseMinutes, 10) || 0;
    const netMins = Math.max(0, (endTotal - startTotal) - pause);
    return (netMins / 60);
  };

  const netHours = calculateNetHours();

  // Additional expenses sum
  const additionalExpensesSum = Object.values(expenses).reduce((acc, curr) => {
    return acc + (parseFloat(curr) || 0);
  }, 0);

  // Car Average Consumption & Fuel Cost Calculation
  const carAvgNum = parseFloat(carAvgKml) || 0;
  const fuelPriceNum = parseFloat(fuelPrice) || 0;
  const totalKmNum = parseFloat(totalKm) || 0;
  
  // Theoretical fuel consumed for the daily KM
  const theoreticalLitersNeeded = (totalKmNum > 0 && carAvgNum > 0) ? (totalKmNum / carAvgNum) : 0;
  const theoreticalFuelCost = theoreticalLitersNeeded * fuelPriceNum;

  // Effective Fuel Spent: If user entered fuelTotal at gas station, use fuelTotal; otherwise use theoretical fuel cost calculated from Car Average (km/L)!
  const fuelSpentNum = parseFloat(fuelTotal) || 0;
  const effectiveFuelCost = fuelSpentNum > 0 ? fuelSpentNum : theoreticalFuelCost;

  // Total Expenses
  const totalExpenses = effectiveFuelCost + additionalExpensesSum;

  // Net Profit
  const netProfit = grossRevenue - totalExpenses;

  // Key Performance Indicators (KPIs)
  const hourlyRate = netHours > 0 ? (netProfit / netHours) : 0;
  const costPerKm = totalKmNum > 0 ? (totalExpenses / totalKmNum) : 0;
  const netPerKm = totalKmNum > 0 ? (netProfit / totalKmNum) : 0;
  const profitMargin = grossRevenue > 0 ? ((netProfit / grossRevenue) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();

    const entryData = {
      id: editingEntry?.id,
      date,
      appEarnings,
      totalKm: totalKmNum,
      startTime,
      endTime,
      pauseMinutes: parseInt(pauseMinutes, 10) || 0,
      netHours,
      carAvgKml: carAvgNum,
      fuelType,
      fuelPrice: fuelPriceNum,
      fuelTotal: fuelSpentNum,
      theoreticalLitersNeeded,
      theoreticalFuelCost,
      effectiveFuelCost,
      expenses,
      totals: {
        grossRevenue,
        totalExpenses,
        netProfit,
        hourlyRate,
        costPerKm,
        netPerKm,
        profitMargin
      }
    };

    saveDailyEntry(entryData);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      resetForm();
    }, 2000);
  };

  const resetForm = () => {
    setEditingEntry(null);
    setAppEarnings({});
    setTotalKm('');
    setFuelTotal('');
    setExpenses({ alimentacao: '', pedagio: '', lavaCarro: '', estacionamento: '', outros: '' });
    setActiveStep(1);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              {editingEntry ? 'Editando Registro Diário' : 'Novo Lançamento Diário'}
            </div>
            <h2 className="text-2xl font-extrabold text-white font-heading">
              Registre os ganhos e custos do seu dia
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Saiba exatamente quanto lucrou por hora e por km rodado
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="glass-input px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-white border border-slate-700/80 bg-slate-800/80"
            />
          </div>
        </div>

        {/* Multi-step Nav Indicator */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-6 pt-5 border-t border-slate-800/80">
          <button
            onClick={() => setActiveStep(1)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeStep === 1 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">1</span>
            <span>Ganhos por App ({Object.values(appEarnings).filter(Boolean).length})</span>
          </button>

          <button
            onClick={() => setActiveStep(2)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeStep === 2 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">2</span>
            <span>Turno & Custos</span>
          </button>

          <button
            onClick={() => setActiveStep(3)}
            className={`col-span-2 sm:col-span-1 flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeStep === 3 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">3</span>
            <span>Resumo do Lucro</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* STEP 1: APPS EARNINGS */}
        {activeStep === 1 && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-heading">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                  Valores Arrecadados no Dia
                </h3>
                <p className="text-xs text-slate-400">Digite quanto você fez em cada aplicativo rodado no dia</p>
              </div>

              <button
                type="button"
                onClick={onOpenAddApp}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Adicionar App
              </button>
            </div>

            {/* App Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {apps.map((app) => {
                const val = appEarnings[app.id] || '';
                return (
                  <div
                    key={app.id}
                    className="glass-card p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between gap-3 relative overflow-hidden group"
                  >
                    <div 
                      className="absolute top-0 left-0 w-1.5 h-full"
                      style={{ backgroundColor: app.color }}
                    />
                    <div className="pl-2">
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {app.name}
                      </h4>
                      <span className="text-[11px] text-slate-400">Valor faturado</span>
                    </div>

                    <div className="relative w-36">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        R$
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        placeholder="0,00"
                        value={val}
                        onChange={(e) => handleAppEarningChange(app.id, e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl glass-input text-right text-base font-bold text-emerald-400 placeholder-slate-600 focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Gross Total Banner */}
            <div className="glass-card p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-wider">
                Faturamento Bruto Parcial:
              </span>
              <span className="text-xl sm:text-2xl font-black text-emerald-400 font-heading">
                R$ {grossRevenue.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                Próximo: Especificações do Turno
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: TURNO & CUSTOS */}
        {activeStep === 2 && (
          <div className="space-y-6 animate-fade-in">
            {/* Quilometragem Total */}
            <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Gauge className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">Quilometragem do Dia</h3>
                  <p className="text-xs text-slate-400">Km total percorrido durante o turno de trabalho</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Km Total do Dia
                </label>
                <div className="relative">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    placeholder="Ex: 185.5"
                    value={totalKm}
                    onChange={(e) => setTotalKm(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 rounded-xl glass-input text-lg font-bold text-white placeholder-slate-600"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 uppercase">
                    KM
                  </span>
                </div>
              </div>
            </div>

            {/* Jornada de Trabalho (Horários & Pausa) */}
            <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white font-heading">Horário de Trabalho</h3>
                    <p className="text-xs text-slate-400">Início, término e tempo de pausa no dia</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Horas Efetivas</span>
                  <span className="text-sm font-extrabold text-amber-400 font-heading">
                    {netHours.toFixed(1)}h de volante
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Horário de Início</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Horário de Término</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pausa (Minutos)</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Ex: 60"
                    value={pauseMinutes}
                    onChange={(e) => setPauseMinutes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                  />
                </div>
              </div>
            </div>

            {/* Combustível & Abastecimento (inclui Média do Carro) */}
            <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Fuel className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">Combustível & Abastecimento</h3>
                  <p className="text-xs text-slate-400">Gastos com combustível e autonomia média do veículo</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Combustível</label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white bg-slate-800"
                  >
                    <option value="gasolina">Gasolina</option>
                    <option value="etanol">Etanol</option>
                    <option value="gnv">GNV (m³)</option>
                    <option value="diesel">Diesel</option>
                    <option value="eletrico">Elétrico (kWh)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Média do Carro (km/L ou m³)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    placeholder="Ex: 11.5"
                    value={carAvgKml}
                    onChange={(e) => setCarAvgKml(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-bold text-blue-400 placeholder-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Preço/Litro ou m³ (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="5.89"
                    value={fuelPrice}
                    onChange={(e) => setFuelPrice(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Total Abastecido no Posto (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="Opcional (ou deixa 0)"
                    value={fuelTotal}
                    onChange={(e) => setFuelTotal(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-sm font-bold text-purple-300"
                  />
                </div>
              </div>

              {totalKmNum > 0 && (
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span>
                    Consumo Calculado ({totalKmNum} km @ {carAvgNum} km/L):
                  </span>
                  <strong className="font-heading text-sm text-purple-300">
                    Custo de Combustível: R$ {effectiveFuelCost.toFixed(2)} ({costPerKm > 0 ? `R$ ${costPerKm.toFixed(2)}/km` : 'Calculando...'})
                  </strong>
                </div>
              )}
            </div>

            {/* Outras Despesas Diárias */}
            <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">Outras Despesas do Dia</h3>
                  <p className="text-xs text-slate-400">Alimentação, pedágios, lava-carro e custos operacionais</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Alimentação (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    value={expenses.alimentacao}
                    onChange={(e) => setExpenses({ ...expenses, alimentacao: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pedágio (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    value={expenses.pedagio}
                    onChange={(e) => setExpenses({ ...expenses, pedagio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Lava-Carro (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    value={expenses.lavaCarro}
                    onChange={(e) => setExpenses({ ...expenses, lavaCarro: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estacionamento (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    value={expenses.estacionamento}
                    onChange={(e) => setExpenses({ ...expenses, estacionamento: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold text-white"
                  />
                </div>

                <div className="col-span-2 sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Outras Despesas (R$)</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="0.00"
                    value={expenses.outros}
                    onChange={(e) => setExpenses({ ...expenses, outros: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold text-white"
                  />
                </div>
              </div>
            </div>

            {/* Step Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs transition-colors"
              >
                Voltar pro Faturamento
              </button>

              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                Ver Resumo Final do Lucro
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: RESUMO E SALVAMENTO (KPI CARDS) */}
        {activeStep === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-card p-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 to-slate-950 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                    <Calculator className="w-6 h-6 text-emerald-400" />
                    Resumo do Lucro do Dia ({date})
                  </h3>
                  <p className="text-xs text-slate-400">Verifique todas as métricas antes de salvar</p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Margem de Lucro</span>
                  <span className={`text-xl font-extrabold font-heading ${profitMargin >= 50 ? 'text-emerald-400' : profitMargin >= 30 ? 'text-amber-400' : 'text-red-400'}`}>
                    {profitMargin.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Top 3 Core Numbers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card p-4 rounded-xl border border-slate-800 bg-slate-800/40">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Faturamento Bruto
                  </span>
                  <span className="text-2xl font-black text-white font-heading">
                    R$ {grossRevenue.toFixed(2)}
                  </span>
                </div>

                <div className="glass-card p-4 rounded-xl border border-slate-800 bg-slate-800/40">
                  <span className="text-xs font-semibold text-red-400 uppercase tracking-wider block mb-1">
                    Gastos Totais
                  </span>
                  <span className="text-2xl font-black text-red-400 font-heading">
                    - R$ {totalExpenses.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Combustível R$ {effectiveFuelCost.toFixed(2)} + Outros R$ {additionalExpensesSum.toFixed(2)}
                  </span>
                </div>

                <div className="glass-card p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 glow-emerald">
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider block mb-1">
                    Lucro Líquido no Bolso
                  </span>
                  <span className="text-3xl font-black text-emerald-400 font-heading">
                    R$ {netProfit.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Intelligence KPIs (R$/h, R$/km, Média Carro) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="glass-card p-3 rounded-xl border border-slate-800 bg-slate-900/60">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Ganhos por Hora</span>
                  <span className="text-lg font-bold text-amber-400 font-heading">
                    R$ {hourlyRate.toFixed(2)}/h
                  </span>
                  <span className="text-[10px] text-slate-500 block">{netHours.toFixed(1)}h trabalhadas</span>
                </div>

                <div className="glass-card p-3 rounded-xl border border-slate-800 bg-slate-900/60">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Custo por Km</span>
                  <span className="text-lg font-bold text-red-400 font-heading">
                    R$ {costPerKm.toFixed(2)}/km
                  </span>
                  <span className="text-[10px] text-slate-500 block">{totalKmNum} km total</span>
                </div>

                <div className="glass-card p-3 rounded-xl border border-slate-800 bg-slate-900/60">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Lucro por Km</span>
                  <span className="text-lg font-bold text-emerald-400 font-heading">
                    R$ {netPerKm.toFixed(2)}/km
                  </span>
                  <span className="text-[10px] text-slate-500 block">Margem líquida/km</span>
                </div>

                <div className="glass-card p-3 rounded-xl border border-slate-800 bg-slate-900/60">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Média do Veículo</span>
                  <span className="text-lg font-bold text-blue-400 font-heading">
                    {carAvgNum} km/L
                  </span>
                  <span className="text-[10px] text-slate-500 block">Autonomia do carro</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="py-3 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-colors"
                >
                  Voltar e Ajustar Dados
                </button>

                <button
                  type="submit"
                  disabled={saveSuccess}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold text-base shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
                >
                  {saveSuccess ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-slate-950 animate-bounce" />
                      Jornada Salva com Sucesso!
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Salvar Jornada Diária
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
