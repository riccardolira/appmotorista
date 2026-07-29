import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  PlusCircle, LayoutDashboard, History, CarFront, Download, 
  LogOut, ShieldCheck, User, ArrowLeftRight 
} from 'lucide-react';

export default function Navbar({ onOpenAddApp, onOpenBackup }) {
  const { activeTab, setActiveTab, currentUser, logout, viewMode, setViewMode, developerCredit } = useApp();

  const driverTabs = [
    { id: 'daily-entry', label: 'Lançar Dia', icon: PlusCircle },
    { id: 'dashboard', label: 'Resumo & KPIs', icon: LayoutDashboard },
    { id: 'history', label: 'Histórico', icon: History },
    { id: 'manage-apps', label: 'Meus Apps', icon: CarFront },
  ];

  return (
    <header className="sticky top-0 z-40 glass-card border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('daily-entry')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-white/20">
              <CarFront className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Control<span className="text-emerald-400">Driver</span>
              </h1>
              <p className="text-[9px] text-emerald-400 font-bold tracking-wider uppercase">Por Ricardo Lira</p>
            </div>
          </div>

          {/* User info & Actions */}
          <div className="flex items-center gap-2">
            {/* View Mode Switcher for test */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setViewMode(viewMode === 'admin' ? 'user' : 'admin')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-all flex items-center gap-1"
                title="Alternar entre Visão Admin e Visão Motorista"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{viewMode === 'admin' ? 'Ver como Motorista' : 'Painel Admin'}</span>
              </button>
            )}

            <button
              onClick={onOpenBackup}
              className="p-2 sm:px-3 sm:py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 transition-all flex items-center gap-1.5"
              title="Backup e Importação"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            {currentUser && (
              <button
                onClick={logout}
                className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                title="Sair da Conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs for Drivers */}
        {viewMode === 'user' && (
          <nav className="flex space-x-1 overflow-x-auto py-2 no-scrollbar border-t border-slate-800/50">
            {driverTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
