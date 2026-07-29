import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const DEVELOPER_CREDIT = "Produzido por Ricardo Lira com o objetivo de melhorar os ganhos dos usuários.";

const DEFAULT_APPS = [
  { id: 'uber', name: 'Uber', color: '#000000', borderColor: '#3b82f6', bgGradient: 'from-blue-600/20 to-slate-900', textColor: '#60a5fa', isDefault: true },
  { id: '99', name: '99 Pop', color: '#f59e0b', borderColor: '#eab308', bgGradient: 'from-amber-500/20 to-slate-900', textColor: '#fbbf24', isDefault: true },
  { id: 'indrive', name: 'InDrive', color: '#06b6d4', borderColor: '#0891b2', bgGradient: 'from-cyan-500/20 to-slate-900', textColor: '#22d3ee', isDefault: true },
  { id: 'ifood', name: 'iFood / Entregas', color: '#ef4444', borderColor: '#dc2626', bgGradient: 'from-red-500/20 to-slate-900', textColor: '#f87171', isDefault: true },
  { id: 'lalamove', name: 'Lalamove', color: '#f97316', borderColor: '#ea580c', bgGradient: 'from-orange-500/20 to-slate-900', textColor: '#fb923c', isDefault: true }
];

export const AppProvider = ({ children }) => {
  // Current Authenticated User (Admin or Driver)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('control_app_user');
    return saved ? JSON.parse(saved) : null;
  });

  // User Accounts list (for Admin management)
  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('control_app_users_list');
    return saved ? JSON.parse(saved) : [
      { id: 1, username: 'admin', password: '357691Jgt.', name: 'Ricardo Lira (Admin)', role: 'admin', createdAt: new Date().toISOString() }
    ];
  });

  const [apps, setApps] = useState(() => {
    const saved = localStorage.getItem('control_app_apps');
    return saved ? JSON.parse(saved) : DEFAULT_APPS;
  });

  const [dailyEntries, setDailyEntries] = useState(() => {
    const saved = localStorage.getItem('control_app_entries');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTabState] = useState(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.replace('#', '');
      if (['daily-entry', 'dashboard', 'history', 'manage-apps'].includes(hash)) {
        return hash;
      }
    }
    return 'daily-entry';
  });

  const [editingEntry, setEditingEntry] = useState(null);

  // Subdomain / Route mode ('user' or 'admin')
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      const pathname = window.location.pathname;
      if (host.startsWith('admin.') || pathname.startsWith('/admin')) {
        return 'admin';
      }
    }
    return 'user';
  });

  // Custom setActiveTab with Browser History Push for Mobile Back Button
  const setActiveTab = (tab, pushHistory = true) => {
    setActiveTabState(tab);
    if (pushHistory && typeof window !== 'undefined') {
      window.history.pushState({ tab }, '', `#${tab}`);
    }
  };

  // Listen to browser / smartphone back button (popstate event)
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state && event.state.tab) {
        setActiveTabState(event.state.tab);
      } else if (window.location.hash) {
        const hash = window.location.hash.replace('#', '');
        if (['daily-entry', 'dashboard', 'history', 'manage-apps'].includes(hash)) {
          setActiveTabState(hash);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('control_app_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('control_app_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('control_app_users_list', JSON.stringify(usersList));
  }, [usersList]);

  useEffect(() => {
    localStorage.setItem('control_app_apps', JSON.stringify(apps));
  }, [apps]);

  useEffect(() => {
    localStorage.setItem('control_app_entries', JSON.stringify(dailyEntries));
  }, [dailyEntries]);

  // LOGIN FUNCTION
  const login = (username, password) => {
    const uLower = username.toLowerCase();
    
    // Check official admin credentials
    if (uLower === 'admin' && password === '357691Jgt.') {
      const adminUser = { id: 1, username: 'admin', name: 'Ricardo Lira (Admin)', role: 'admin' };
      setCurrentUser(adminUser);
      setViewMode('admin');
      return { success: true, user: adminUser };
    }

    // Check users list
    const foundUser = usersList.find(u => u.username.toLowerCase() === uLower);
    if (foundUser && (foundUser.password === password || !foundUser.password)) {
      setCurrentUser(foundUser);
      setViewMode(foundUser.role === 'admin' ? 'admin' : 'user');
      return { success: true, user: foundUser };
    }

    return { success: false, message: 'Usuário ou senha incorretos.' };
  };

  // LOGOUT FUNCTION
  const logout = () => {
    setCurrentUser(null);
  };

  // ADMIN: CREATE NEW USER
  const createUser = (newUser) => {
    const exists = usersList.some(u => u.username.toLowerCase() === newUser.username.toLowerCase());
    if (exists) {
      return { success: false, message: 'Nome de usuário já existe no sistema.' };
    }

    const created = {
      id: Date.now(),
      username: newUser.username.trim(),
      name: newUser.name.trim(),
      password: newUser.password.trim(),
      role: newUser.role || 'user',
      createdAt: new Date().toISOString()
    };

    setUsersList(prev => [created, ...prev]);
    return { success: true, message: `Usuário "${created.username}" criado com sucesso!` };
  };

  // ADMIN: DELETE USER
  const deleteUser = (userId) => {
    setUsersList(prev => prev.filter(u => u.id !== userId));
  };

  // Add Custom App
  const addApp = (newApp) => {
    const appObj = {
      id: 'custom_' + Date.now(),
      name: newApp.name,
      color: newApp.color || '#10b981',
      borderColor: newApp.color || '#10b981',
      bgGradient: 'from-emerald-500/20 to-slate-900',
      textColor: newApp.color || '#34d399',
      isDefault: false
    };
    setApps(prev => [...prev, appObj]);
  };

  const deleteApp = (appId) => {
    setApps(prev => prev.filter(a => a.id !== appId));
  };

  // Save or Update Daily Entry
  const saveDailyEntry = (entry) => {
    if (entry.id) {
      setDailyEntries(prev => prev.map(e => e.id === entry.id ? entry : e));
    } else {
      const newEntry = {
        ...entry,
        id: 'entry_' + Date.now(),
        userId: currentUser ? currentUser.id : 1,
        createdAt: new Date().toISOString()
      };
      setDailyEntries(prev => [newEntry, ...prev]);
    }
    setEditingEntry(null);
  };

  const deleteDailyEntry = (entryId) => {
    setDailyEntries(prev => prev.filter(e => e.id !== entryId));
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ apps, dailyEntries, usersList }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `control_driver_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importData = (jsonContent) => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (parsed.apps && Array.isArray(parsed.apps)) setApps(parsed.apps);
      if (parsed.dailyEntries && Array.isArray(parsed.dailyEntries)) setDailyEntries(parsed.dailyEntries);
      if (parsed.usersList && Array.isArray(parsed.usersList)) setUsersList(parsed.usersList);
      return { success: true, message: 'Dados restaurados com sucesso!' };
    } catch (err) {
      return { success: false, message: 'Arquivo de backup inválido.' };
    }
  };

  return (
    <AppContext.Provider value={{
      developerCredit: DEVELOPER_CREDIT,
      currentUser,
      login,
      logout,
      usersList,
      createUser,
      deleteUser,
      apps,
      addApp,
      deleteApp,
      dailyEntries,
      saveDailyEntry,
      deleteDailyEntry,
      activeTab,
      setActiveTab,
      editingEntry,
      setEditingEntry,
      viewMode,
      setViewMode,
      exportData,
      importData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
