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
  // Current Authenticated User
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('control_app_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Users List (Synced with Hostinger MySQL DB)
  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('control_app_users_list');
    return saved ? JSON.parse(saved) : [
      { id: 1, username: 'admin', name: 'Ricardo Lira (Admin)', role: 'admin' }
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

  // Custom setActiveTab with Browser History Push
  const setActiveTab = (tab, pushHistory = true) => {
    setActiveTabState(tab);
    if (pushHistory && typeof window !== 'undefined') {
      window.history.pushState({ tab }, '', `#${tab}`);
    }
  };

  // Listen to browser / smartphone back button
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

  // Sync dailyEntries and usersList to localStorage
  useEffect(() => {
    localStorage.setItem('control_app_entries', JSON.stringify(dailyEntries));
  }, [dailyEntries]);

  useEffect(() => {
    localStorage.setItem('control_app_users_list', JSON.stringify(usersList));
  }, [usersList]);

  // Fetch Users from Hostinger DB
  const refreshUsersList = async () => {
    try {
      const res = await fetch('./api/index.php?action=get_users');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.users)) {
          setUsersList(data.users);
        }
      }
    } catch (e) {
      // Local fallback
    }
  };

  // Fetch User Entries from Hostinger DB
  const refreshEntriesList = async (uId) => {
    const userId = uId || currentUser?.id;
    if (!userId) return;
    try {
      const res = await fetch(`./api/index.php?action=get_entries&userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.entries)) {
          setDailyEntries(data.entries);
        }
      }
    } catch (e) {
      // Local fallback
    }
  };

  // Refresh DB data on mount
  useEffect(() => {
    refreshUsersList();
    if (currentUser?.id) {
      refreshEntriesList(currentUser.id);
    }
  }, [currentUser?.id]);

  // Save currentUser to LocalStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('control_app_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('control_app_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('control_app_apps', JSON.stringify(apps));
  }, [apps]);

  // ADMIN: CREATE NEW USER IN HOSTINGER MYSQL DB
  const createUser = async (newUser) => {
    try {
      const res = await fetch('./api/index.php?action=create_user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if (data.success) {
        await refreshUsersList();
        return { success: true, message: data.message || 'Usuário cadastrado no banco!' };
      } else {
        return { success: false, message: data.message || 'Erro ao cadastrar usuário.' };
      }
    } catch (e) {
      const exists = usersList.some(u => u.username.toLowerCase() === newUser.username.toLowerCase());
      if (exists) return { success: false, message: 'Nome de usuário já existe.' };

      const created = {
        id: Date.now(),
        username: newUser.username.trim().toLowerCase(),
        name: newUser.name.trim(),
        password: newUser.password.trim(),
        role: newUser.role || 'user',
        createdAt: new Date().toISOString()
      };
      setUsersList(prev => [created, ...prev]);
      return { success: true, message: `Usuário "${created.username}" criado localmente!` };
    }
  };

  // LOGIN FUNCTION (Hostinger DB First with Auto-Migration for Legacy Local Users)
  const login = async (username, password) => {
    const uLower = username.trim().toLowerCase();

    try {
      const res = await fetch('./api/index.php?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: uLower, password: password.trim() })
      });

      const data = await res.json();

      if (res.ok && data.success && data.user) {
        setCurrentUser(data.user);
        setViewMode(data.user.role === 'admin' ? 'admin' : 'user');
        await refreshEntriesList(data.user.id);
        return { success: true, user: data.user };
      } else {
        // If user was created locally before DB sync (e.g. ricardobass), auto-migrate to Hostinger DB!
        const localFound = usersList.find(u => u.username.toLowerCase() === uLower);
        if (localFound && (localFound.password === password.trim() || !localFound.password)) {
          const regRes = await createUser({
            username: uLower,
            name: localFound.name || uLower,
            password: password.trim(),
            role: localFound.role || 'user'
          });

          if (regRes.success) {
            const retryRes = await fetch('./api/index.php?action=login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: uLower, password: password.trim() })
            });
            const retryData = await retryRes.json();
            if (retryRes.ok && retryData.success && retryData.user) {
              setCurrentUser(retryData.user);
              setViewMode(retryData.user.role === 'admin' ? 'admin' : 'user');
              return { success: true, user: retryData.user };
            }
          }
        }
        return { success: false, message: data.message || 'Usuário ou senha incorretos.' };
      }
    } catch (e) {
      // Offline fallback only when server network connection is down
      if (uLower === 'admin' && password === '357691Jgt.') {
        const adminUser = { id: 1, username: 'admin', name: 'Ricardo Lira (Admin)', role: 'admin' };
        setCurrentUser(adminUser);
        setViewMode('admin');
        return { success: true, user: adminUser };
      }

      const foundUser = usersList.find(u => u.username.toLowerCase() === uLower);
      if (foundUser && (foundUser.password === password || !foundUser.password)) {
        setCurrentUser(foundUser);
        setViewMode(foundUser.role === 'admin' ? 'admin' : 'user');
        return { success: true, user: foundUser };
      }

      return { success: false, message: 'Sem conexão com o servidor e credenciais locais inválidas.' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // ADMIN: DELETE USER IN HOSTINGER MYSQL DB
  const deleteUser = async (userId) => {
    try {
      await fetch('./api/index.php?action=delete_user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      await refreshUsersList();
    } catch (e) {
      setUsersList(prev => prev.filter(u => u.id !== userId));
    }
  };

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

  // SAVE DAILY ENTRY TO HOSTINGER MYSQL DB
  const saveDailyEntry = async (entry) => {
    const uId = currentUser ? currentUser.id : 1;
    const entryData = {
      ...entry,
      id: entry.id || ('entry_' + Date.now()),
      userId: uId,
      createdAt: new Date().toISOString()
    };

    setDailyEntries(prev => {
      const idx = prev.findIndex(e => e.id === entryData.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = entryData;
        return copy;
      }
      return [entryData, ...prev];
    });

    try {
      await fetch('./api/index.php?action=save_entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entryData)
      });
    } catch (e) {
      // Offline local save maintained via state & useEffect
    }

    setEditingEntry(null);
  };

  // DELETE DAILY ENTRY FROM HOSTINGER MYSQL DB AND LOCAL
  const deleteDailyEntry = async (entryId) => {
    const uId = currentUser ? currentUser.id : 1;
    setDailyEntries(prev => prev.filter(e => e.id !== entryId));

    try {
      await fetch('./api/index.php?action=delete_entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: entryId, userId: uId })
      });
    } catch (e) {
      // Local fallback handled
    }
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

  const importData = async (jsonContent) => {
    try {
      const parsed = JSON.parse(jsonContent);
      if (parsed.apps && Array.isArray(parsed.apps)) setApps(parsed.apps);
      if (parsed.dailyEntries && Array.isArray(parsed.dailyEntries)) {
        setDailyEntries(parsed.dailyEntries);
        if (currentUser?.id) {
          for (const entry of parsed.dailyEntries) {
            await saveDailyEntry(entry);
          }
        }
      }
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
      refreshUsersList,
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
