import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, UserPlus, Users, KeyRound, User, CheckCircle2, 
  Trash2, AlertCircle, Sparkles, LogOut, Key
} from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function AdminDashboard() {
  const { usersList, createUser, deleteUser, logout, developerCredit } = useApp();
  
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');

  const [resetUserId, setResetUserId] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const [message, setMessage] = useState(null);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !name.trim() || !password.trim()) {
      setMessage({ type: 'error', text: 'Preencha todos os campos obrigatórios.' });
      return;
    }

    const res = await createUser({
      username: username.trim().toLowerCase(),
      name: name.trim(),
      password: password.trim(),
      role
    });

    setMessage({ type: res.success ? 'success' : 'error', text: res.message });

    if (res.success) {
      setUsername('');
      setName('');
      setPassword('');
      setRole('user');
    }
  };

  const handleResetPassword = async (userId) => {
    if (!newPassword.trim()) {
      alert('Digite a nova senha para o motorista.');
      return;
    }

    try {
      const res = await fetch('./api/index.php?action=reset_password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newPassword: newPassword.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'Senha do motorista redefinida com sucesso!' });
        setResetUserId(null);
        setNewPassword('');
      } else {
        alert(data.message || 'Erro ao alterar senha.');
      }
    } catch (e) {
      alert('Erro de conexão ao alterar senha.');
    }
  };

  const handleDeleteUser = async (userId, uName) => {
    if (window.confirm(`Tem certeza que deseja remover a conta do motorista "${uName}"?`)) {
      await deleteUser(userId);
      setMessage({ type: 'success', text: `Conta "${uName}" removida com sucesso.` });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 animate-fade-in">
      {/* Header Banner */}
      <div className="glass-card p-5 sm:p-6 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-slate-900 via-slate-900/90 to-blue-950/40 relative overflow-hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Logo" className="w-12 h-12 rounded-xl object-contain shadow-md" />
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" /> Subdomínio Admin
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                Painel do Administrador (Ricardo Lira)
              </h2>
              <p className="text-xs text-slate-400">
                Gerenciamento de contas de motoristas e senhas de acesso
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold"
            title="Sair da Conta Admin"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>

      {/* Form: Create User */}
      <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-5">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-white font-heading">Cadastrar Novo Motorista</h3>
        </div>

        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Nome Completo do Motorista
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ex: João da Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Usuário para Login (Sem espaços)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ex: joaosilva"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm font-medium"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Senha de Acesso
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ex: 123456"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Nível de Acesso
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm font-semibold bg-slate-800"
              >
                <option value="user">Motorista / Usuário Padrão</option>
                <option value="admin">Administrador (Gestor)</option>
              </select>
            </div>
          </div>

          {message && (
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
              {message.text}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Criar Conta do Motorista
          </button>
        </form>
      </div>

      {/* Users List & Reset Password Tool */}
      <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold text-white font-heading">Contas Cadastradas ({usersList.length})</h3>
          </div>
        </div>

        <div className="space-y-3">
          {usersList.map((user) => (
            <div
              key={user.id}
              className="p-4 rounded-xl glass-card border border-slate-800 space-y-3 bg-slate-900/60"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${user.role === 'admin' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
                    {user.name.slice(0, 1)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      {user.name}
                      {user.role === 'admin' && (
                        <span className="text-[10px] bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold">
                          ADMIN
                        </span>
                      )}
                    </h4>
                    <span className="text-xs text-slate-400">Login: <strong className="text-emerald-400">@{user.username}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setResetUserId(resetUserId === user.id ? null : user.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white border border-slate-700 flex items-center gap-1"
                    title="Redefinir Senha"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-400" />
                    <span>Senha</span>
                  </button>

                  {user.role !== 'admin' && (
                    <button
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                      title="Remover conta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Password Reset Drawer */}
              {resetUserId === user.id && (
                <div className="p-3 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center gap-2 animate-fade-in">
                  <input
                    type="text"
                    placeholder="Digite a nova senha"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg glass-input text-xs text-white"
                  />
                  <button
                    onClick={() => handleResetPassword(user.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs shadow-md"
                  >
                    Salvar Senha
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Developer Branding */}
      <div className="text-center pt-4 text-xs text-slate-400">
        <p className="font-semibold text-emerald-400">{developerCredit}</p>
      </div>
    </div>
  );
}
