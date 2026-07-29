import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import DailyEntryForm from './components/DailyEntryForm';
import Dashboard from './components/Dashboard';
import HistoryList from './components/HistoryList';
import ManageAppsModal from './components/ManageAppsModal';
import AddAppModal from './components/AddAppModal';
import BackupModal from './components/BackupModal';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import InstallPrompt from './components/InstallPrompt';
import { Sparkles, Smartphone } from 'lucide-react';

function MainContent() {
  const { currentUser, activeTab, dailyEntries, saveDailyEntry, viewMode, developerCredit } = useApp();
  const [isAddAppModalOpen, setIsAddAppModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // If not logged in, render Login Screen
  if (!currentUser) {
    return (
      <>
        <Login />
        <InstallPrompt />
      </>
    );
  }

  // Sample data generator for quick testing if empty
  const handleAddSampleData = () => {
    const today = new Date();
    const dates = [
      new Date(today.getTime() - 2 * 86400000).toISOString().split('T')[0],
      new Date(today.getTime() - 1 * 86400000).toISOString().split('T')[0],
      today.toISOString().split('T')[0],
    ];

    const samples = [
      {
        date: dates[0],
        appEarnings: { uber: '180.50', '99': '120.00', indrive: '65.00' },
        totalKm: 195.0,
        carAvgKml: 11.5,
        startTime: '06:30',
        endTime: '17:30',
        pauseMinutes: 60,
        netHours: 10.0,
        fuelType: 'gasolina',
        fuelPrice: 5.89,
        fuelTotal: 95.00,
        estimatedLiters: 16.12,
        expenses: { alimentacao: '25.00', pedagio: '8.50', lavaCarro: '0', estacionamento: '0', outros: '0' },
        totals: {
          grossRevenue: 365.50,
          totalExpenses: 128.50,
          netProfit: 237.00,
          hourlyRate: 23.70,
          costPerKm: 0.66,
          netPerKm: 1.22,
          profitMargin: 64.84
        }
      },
      {
        date: dates[1],
        appEarnings: { uber: '240.00', '99': '90.00', ifood: '55.00' },
        totalKm: 210.0,
        carAvgKml: 12.0,
        startTime: '07:00',
        endTime: '19:00',
        pauseMinutes: 60,
        netHours: 11.0,
        fuelType: 'gasolina',
        fuelPrice: 5.89,
        fuelTotal: 105.00,
        estimatedLiters: 17.82,
        expenses: { alimentacao: '30.00', pedagio: '0', lavaCarro: '0', estacionamento: '5.00', outros: '0' },
        totals: {
          grossRevenue: 385.00,
          totalExpenses: 140.00,
          netProfit: 245.00,
          hourlyRate: 22.27,
          costPerKm: 0.67,
          netPerKm: 1.17,
          profitMargin: 63.64
        }
      },
      {
        date: dates[2],
        appEarnings: { uber: '210.00', '99': '145.00', indrive: '80.00' },
        totalKm: 225.0,
        carAvgKml: 11.0,
        startTime: '06:00',
        endTime: '18:00',
        pauseMinutes: 45,
        netHours: 11.25,
        fuelType: 'etanol',
        fuelPrice: 3.99,
        fuelTotal: 110.00,
        estimatedLiters: 27.56,
        expenses: { alimentacao: '28.00', pedagio: '12.00', lavaCarro: '20.00', estacionamento: '0', outros: '0' },
        totals: {
          grossRevenue: 435.00,
          totalExpenses: 170.00,
          netProfit: 265.00,
          hourlyRate: 23.55,
          costPerKm: 0.75,
          netPerKm: 1.18,
          profitMargin: 60.92
        }
      }
    ];

    samples.forEach(s => saveDailyEntry(s));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Navbar
        onOpenAddApp={() => setIsAddAppModalOpen(true)}
        onOpenBackup={() => setIsBackupModalOpen(true)}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6">
        {/* If Admin view is active */}
        {viewMode === 'admin' ? (
          <AdminDashboard />
        ) : (
          <>
            {/* Sample Data Quick Loader for First Time Users */}
            {dailyEntries.length === 0 && (
              <div className="mb-6 p-4 rounded-2xl glass-card border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-emerald-300 text-xs sm:text-sm">
                  <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    Quer testar os gráficos e estatísticas com dados demonstrativos?
                  </span>
                </div>
                <button
                  onClick={handleAddSampleData}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all whitespace-nowrap"
                >
                  Carregar Dados de Exemplo
                </button>
              </div>
            )}

            {/* Tab Content Rendering */}
            {activeTab === 'daily-entry' && (
              <DailyEntryForm onOpenAddApp={() => setIsAddAppModalOpen(true)} />
            )}

            {activeTab === 'dashboard' && <Dashboard />}

            {activeTab === 'history' && <HistoryList />}

            {activeTab === 'manage-apps' && (
              <ManageAppsModal onOpenAddApp={() => setIsAddAppModalOpen(true)} />
            )}
          </>
        )}
      </main>

      {/* Footer with Developer Signature */}
      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-6 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>Control App — Otimizado 100% para Celulares</span>
          </div>
          <div>
            <span className="font-semibold text-emerald-400/90">{developerCredit}</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AddAppModal
        isOpen={isAddAppModalOpen}
        onClose={() => setIsAddAppModalOpen(false)}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
      />

      {/* PWA Installation Prompt Banner */}
      <InstallPrompt />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
