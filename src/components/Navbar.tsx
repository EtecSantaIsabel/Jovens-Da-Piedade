import React, { useState } from 'react';
import { 
  BookOpen, 
  Calendar, 
  Users, 
  Bell, 
  ChevronDown,
  Sparkles,
  UserCheck,
  Plus,
  X,
  MessageSquare,
  UserPlus,
  Church,
  GraduationCap,
  MessageCircle,
  ShieldAlert,
  FolderOpen,
  Camera
} from 'lucide-react';
import { Member } from '../types';
import { updateMemberProfile } from '../lib/dbService';
import PrivacySettingsModal from './PrivacySettingsModal';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: Member;
  allMembers: Member[];
  setCurrentUser: (member: Member) => void;
  unreadNotificationsCount: number;
  setIsNotifCenterOpen: (open: boolean) => void;
  onLogout: () => void;
  setSelectedMemberId: (id: string | null) => void;
  onRedirectToRegister: (email: string) => void;
  pushEnabled: boolean;
  setPushEnabled: (enabled: boolean) => void;
  contactsPermission: boolean;
  setContactsPermission: (granted: boolean) => void;
  filesPermission: boolean;
  setFilesPermission: (granted: boolean) => void;
}

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
  "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=200"
];

export default function Navbar({
  currentTab,
  setCurrentTab,
  currentUser,
  allMembers,
  setCurrentUser,
  unreadNotificationsCount,
  setIsNotifCenterOpen,
  onLogout,
  setSelectedMemberId,
  onRedirectToRegister,
  pushEnabled,
  setPushEnabled,
  contactsPermission,
  setContactsPermission,
  filesPermission,
  setFilesPermission
}: NavbarProps) {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isChangeAccountOpen, setIsChangeAccountOpen] = useState(false);
  const [changeAccountEmail, setChangeAccountEmail] = useState('');
  const [changeAccountError, setChangeAccountError] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Form states for member registration
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'Membro' | 'Líder' | 'Administrador'>('Membro');
  const [regBio, setRegBio] = useState('');
  const [regInstagram, setRegInstagram] = useState('');
  const [regPhoto, setRegPhoto] = useState(AVATAR_OPTIONS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tabs = [
    { id: 'feed', label: 'Postagens', icon: BookOpen },
    { id: 'groups', label: 'Grupos', icon: MessageSquare },
    { id: 'events', label: 'Eventos', icon: Calendar },
    ...(currentUser.role === 'Administrador' ? [{ id: 'members', label: 'Membros', icon: Users }] : []),
  ];

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) return;

    try {
      setIsSubmitting(true);
      const newId = `m_user_${Date.now()}`;
      const newMember: Member = {
        id: newId,
        name: regName.trim(),
        email: regEmail.trim(),
        photoUrl: regPhoto,
        role: regRole,
        bio: regBio.trim(),
        instagram: regInstagram.trim() || undefined,
        joinedAt: new Date().toISOString()
      };

      await updateMemberProfile(newMember);
      setCurrentUser(newMember);
      
      // Reset form & close
      setRegName('');
      setRegEmail('');
      setRegRole('Membro');
      setRegBio('');
      setRegInstagram('');
      setRegPhoto(AVATAR_OPTIONS[0]);
      setIsRegisterModalOpen(false);
      setShowUserDropdown(false);
    } catch (err) {
      console.error("Erro ao cadastrar novo perfil:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-wine/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and title */}
        <div 
          className="flex cursor-pointer items-center space-x-2.5"
          onClick={() => setCurrentTab('feed')}
          id="nav-logo"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl overflow-hidden shadow-lg shadow-wine-light/50 transition-transform hover:scale-105 border border-wine/10 bg-white">
            <img 
              src="/src/assets/images/app_logo_1784304269337.jpg" 
              alt="Logo Jovens da Piedade" 
              className="h-full w-full object-cover" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-display text-base font-black tracking-tight text-slate-800 leading-none">
              Jovens da <span className="text-wine font-black">Piedade</span>
            </h1>
            <p className="text-[9px] font-black uppercase tracking-widest text-gold mt-1">
              Paróquia da Piedade
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 md:space-x-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center space-x-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-wine-light text-wine shadow-sm shadow-wine-light'
                    : 'text-slate-500 hover:bg-wine-light hover:text-wine'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-wine' : 'text-slate-400'}`} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center space-x-3">
          
          {/* Notification Button */}
          <button
            id="btn-notifications"
            onClick={() => setIsNotifCenterOpen(true)}
            className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-100 bg-white text-slate-600 hover:bg-orange-50 hover:text-orange-600 transition-colors shadow-sm"
          >
            <Bell className="h-5 w-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white border-2 border-white animate-pulse">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* User selector acting as member */}
          <div className="relative">
            <button
              id="btn-user-dropdown"
              onClick={() => {
                setSelectedMemberId(currentUser.id);
                setCurrentTab('members');
                setShowUserDropdown(!showUserDropdown);
              }}
              className="flex items-center space-x-2 rounded-2xl border border-amber-100 bg-white p-1.5 pr-3 hover:bg-amber-50 transition-colors shadow-sm"
            >
              <img
                src={currentUser.photoUrl}
                alt={currentUser.name}
                className="h-8 w-8 rounded-xl object-cover ring-2 ring-orange-100"
                referrerPolicy="no-referrer"
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-700 leading-tight truncate max-w-[100px]">
                  {currentUser.name}
                </p>
                <span className="text-[10px] text-orange-500 font-bold">
                  {currentUser.role}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {/* Dropdown for active user profile & Change Account option */}
            {showUserDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowUserDropdown(false)}
                />
                <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-amber-100 bg-white p-2.5 shadow-xl ring-1 ring-black/5 z-20">
                  <div className="px-3 py-1.5 border-b border-amber-50 mb-1.5">
                    <p className="text-[10px] font-black tracking-wider text-slate-400 uppercase">
                      Perfil Ativo:
                    </p>
                    <button
                      id="btn-dropdown-go-profile"
                      onClick={() => {
                        setSelectedMemberId(currentUser.id);
                        setCurrentTab('members');
                        setShowUserDropdown(false);
                      }}
                      className="mt-1.5 flex w-full items-center space-x-2.5 rounded-xl bg-orange-50/50 p-2 text-left text-xs transition-colors hover:bg-orange-50"
                    >
                      <img
                        src={currentUser.photoUrl}
                        alt={currentUser.name}
                        className="h-7 w-7 rounded-lg object-cover shrink-0 ring-1 ring-orange-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 truncate">
                        <p className="font-bold text-xs leading-none text-slate-800">{currentUser.name}</p>
                        <span className="text-[9px] text-slate-400 mt-0.5 block">{currentUser.role}</span>
                      </div>
                    </button>
                  </div>
                  
                  <div className="space-y-1">
                    <button
                      id="btn-trigger-privacy-settings"
                      onClick={() => {
                        setShowUserDropdown(false);
                        setIsSettingsOpen(true);
                      }}
                      className="flex w-full items-center space-x-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-amber-50 transition-colors font-bold cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
                      <span>Privacidade & Permissões</span>
                    </button>
                    
                    <button
                      id="btn-trigger-change-account"
                      onClick={() => {
                        setIsChangeAccountOpen(true);
                      }}
                      className="flex w-full items-center space-x-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-orange-600 hover:bg-orange-50 transition-colors font-bold cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4 shrink-0" />
                      <span>Alterar Conta</span>
                    </button>
                  </div>

                  <div className="border-t border-amber-50 mt-1.5 pt-1.5 flex flex-col px-1">
                    <button
                      id="btn-logout-dropdown"
                      onClick={() => {
                        setShowUserDropdown(false);
                        onLogout();
                      }}
                      className="flex w-full items-center space-x-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors font-bold cursor-pointer"
                    >
                      <span>🚪 Sair da Conta</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

        </div>

      </div>

      {/* MEMBER ACCOUNT REGISTRATION MODAL */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2.5rem] bg-white p-6 sm:p-8 shadow-2xl border border-amber-100 animate-in fade-in zoom-in-95 duration-250">
            <div className="flex items-center justify-between border-b border-amber-100 pb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-50 rounded-xl">
                  <UserPlus className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-display font-black text-slate-800 text-sm">Criar Nova Conta</h3>
                  <p className="text-[10px] text-slate-400 font-bold">Cadastre seu perfil de membro</p>
                </div>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-orange-50 text-slate-400 hover:text-orange-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="mt-5 space-y-4">
              {/* Profile Photo Select */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Escolha seu Avatar</label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_OPTIONS.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRegPhoto(url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        regPhoto === url ? 'border-orange-500 scale-105 shadow-md shadow-orange-100' : 'border-transparent hover:scale-102 opacity-75'
                      }`}
                    >
                      <img src={url} alt={`Avatar option ${i}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Seu nome"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">E-mail *</label>
                <input
                  type="email"
                  required
                  placeholder="seu.email@exemplo.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>

              {/* Role select */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Função / Cargo</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as any)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
                >
                  <option value="Membro">Participante (Membro)</option>
                  <option value="Líder">Líder do Grupo</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Sobre você (Biografia)</label>
                <textarea
                  rows={2}
                  placeholder="Escreva sobre você..."
                  value={regBio}
                  onChange={(e) => setRegBio(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white resize-none"
                />
              </div>

              {/* Instagram */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Instagram (Opcional)</label>
                <input
                  type="text"
                  placeholder="@seu_perfil"
                  value={regInstagram}
                  onChange={(e) => setRegInstagram(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-amber-50 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="rounded-xl border border-amber-100 px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors shadow-md shadow-orange-100"
                >
                  {isSubmitting ? "Cadastrando..." : "Cadastrar e Entrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ALTERAR CONTA MODAL */}
      {isChangeAccountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[2.5rem] bg-white p-6 sm:p-8 shadow-2xl border border-amber-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-amber-100 pb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-50 rounded-xl">
                  <UserPlus className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-display font-black text-slate-800 text-sm">Alterar Conta</h3>
                  <p className="text-[10px] text-slate-400 font-bold">Digite o e-mail da sua conta</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsChangeAccountOpen(false);
                  setChangeAccountError('');
                  setChangeAccountEmail('');
                }}
                className="rounded-full p-1.5 hover:bg-orange-50 text-slate-400 hover:text-orange-600 transition-colors"
                id="btn-close-change-account"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {changeAccountError && (
              <div className="mt-4 p-2 bg-red-50 border border-red-100 rounded-xl text-red-600 text-[10px] font-bold">
                {changeAccountError}
              </div>
            )}

            <form onSubmit={(e) => {
              e.preventDefault();
              setChangeAccountError('');
              const emailInput = changeAccountEmail.trim().toLowerCase();
              if (!emailInput) return;

              const found = allMembers.find(m => m.email.toLowerCase() === emailInput);
              if (found) {
                // Log in / switch immediately
                setCurrentUser(found);
                setSelectedMemberId(found.id);
                setCurrentTab('members');
                setIsChangeAccountOpen(false);
                setShowUserDropdown(false);
                setChangeAccountEmail('');
              } else {
                // Not in database: go to create account page
                setIsChangeAccountOpen(false);
                setShowUserDropdown(false);
                onLogout();
                onRedirectToRegister(emailInput);
                setChangeAccountEmail('');
              }
            }} className="mt-5 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">E-mail da Conta *</label>
                <input
                  type="email"
                  required
                  placeholder="seu.email@exemplo.com"
                  value={changeAccountEmail}
                  onChange={(e) => setChangeAccountEmail(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white"
                  id="change-account-email-input"
                />
              </div>

              <div className="pt-4 border-t border-amber-50 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangeAccountOpen(false);
                    setChangeAccountError('');
                    setChangeAccountEmail('');
                  }}
                  className="rounded-xl border border-amber-100 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition-colors shadow-md shadow-orange-100"
                  id="btn-submit-change-account"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSettingsOpen && (
        <PrivacySettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          pushEnabled={pushEnabled}
          setPushEnabled={setPushEnabled}
          contactsPermission={contactsPermission}
          setContactsPermission={setContactsPermission}
          filesPermission={filesPermission}
          setFilesPermission={setFilesPermission}
        />
      )}
    </header>
  );
}
