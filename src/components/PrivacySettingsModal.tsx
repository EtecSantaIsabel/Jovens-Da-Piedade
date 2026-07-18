import React, { useState } from 'react';
import { 
  X, 
  Bell, 
  Users, 
  FolderOpen, 
  Camera, 
  ShieldAlert, 
  Lock, 
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface PrivacySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pushEnabled: boolean;
  setPushEnabled: (enabled: boolean) => void;
  contactsPermission: boolean;
  setContactsPermission: (granted: boolean) => void;
  filesPermission: boolean;
  setFilesPermission: (granted: boolean) => void;
}

export default function PrivacySettingsModal({
  isOpen,
  onClose,
  pushEnabled,
  setPushEnabled,
  contactsPermission,
  setContactsPermission,
  filesPermission,
  setFilesPermission
}: PrivacySettingsModalProps) {
  // Local state for interactive permission prompt modal
  const [promptType, setPromptType] = useState<'push' | 'contacts' | 'photos' | 'files' | null>(null);
  const [photoPermission, setPhotoPermission] = useState<boolean>(filesPermission); // Sync initially

  // Shows the permission alert request
  const handleToggle = (type: 'push' | 'contacts' | 'photos' | 'files', currentValue: boolean) => {
    if (!currentValue) {
      // If turning on, show the native-looking confirmation prompt
      setPromptType(type);
    } else {
      // If turning off, disable immediately
      if (type === 'push') setPushEnabled(false);
      if (type === 'contacts') setContactsPermission(false);
      if (type === 'files') setFilesPermission(false);
      if (type === 'photos') {
        setPhotoPermission(false);
      }
    }
  };

  const handleGrantPermission = () => {
    if (!promptType) return;

    if (promptType === 'push') {
      setPushEnabled(true);
      // Trigger actual browser Notification request if supported
      if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification("⛪ Pietá - Grupo de Jovens", {
              body: "Suas notificações push foram ativadas com sucesso! Você receberá alertas de posts e atualizações em tempo real.",
              icon: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200"
            });
          }
        });
      }
    } else if (promptType === 'contacts') {
      setContactsPermission(true);
    } else if (promptType === 'files') {
      setFilesPermission(true);
    } else if (promptType === 'photos') {
      setPhotoPermission(true);
    }

    setPromptType(null);
  };

  const getPromptDetails = () => {
    switch (promptType) {
      case 'push':
        return {
          title: "Ativar Notificações Push?",
          description: "O aplicativo enviará notificações sobre novas postagens do administrador ou líderes que você segue, comentários, curtidas e novos eventos, mesmo quando o aplicativo estiver fechado.",
          icon: <Bell className="h-10 w-10 text-amber-500 animate-bounce" />
        };
      case 'contacts':
        return {
          title: "Permitir acesso aos Contatos?",
          description: "Precisamos de acesso aos seus contatos para que você possa convidar outros jovens da paróquia e conectar-se facilmente com membros da comunidade.",
          icon: <Users className="h-10 w-10 text-orange-500 animate-pulse" />
        };
      case 'photos':
        return {
          title: "Permitir acesso à Galeria de Fotos?",
          description: "Acesso necessário para selecionar fotos e mídias do seu dispositivo ao publicar testemunhos, criar eventos ou atualizar sua foto de perfil.",
          icon: <Camera className="h-10 w-10 text-blue-500 animate-pulse" />
        };
      case 'files':
        return {
          title: "Permitir acesso aos Arquivos?",
          description: "O aplicativo precisa de acesso aos seus arquivos para que você possa carregar documentos, mídias e anexos de denúncias ou canais paroquiais.",
          icon: <FolderOpen className="h-10 w-10 text-emerald-500 animate-pulse" />
        };
      default:
        return null;
    }
  };

  const promptDetails = getPromptDetails();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
      
      {/* Main Panel */}
      <div className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl border border-amber-50 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-wine to-wine-dark px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ShieldAlert className="h-6 w-6 text-gold" />
            <div>
              <h2 className="font-display font-black text-sm uppercase tracking-wider text-gold">Privacidade & Permissões</h2>
              <p className="text-[10px] text-neutral-300">Gerencie seus dados e acessos de forma transparente</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* LGPD Safety Notice */}
          <div className="rounded-2xl bg-amber-50/50 border border-amber-100 p-4 flex items-start space-x-3.5">
            <Lock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Proteção de Dados & Conformidade LGPD</h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Em conformidade com a <strong>Lei Geral de Proteção de Dados (LGPD)</strong>, declaramos que todas as suas informações pessoais, fotos e contatos são criptografados de ponta a ponta. Nenhum dado é vendido ou compartilhado com terceiros. Seus acessos são de uso exclusivo e restrito ao ecossistema paroquial do grupo.
              </p>
              <div className="mt-2.5 inline-flex items-center space-x-1.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5">
                <CheckCircle className="h-3 w-3 text-emerald-600" />
                <span>Ambiente Seguro LGPD</span>
              </div>
            </div>
          </div>

          {/* List of Permissions Switches */}
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-neutral-100 pb-1.5">Permissões de Acesso</h3>
            
            {/* 1. Push Notifications */}
            <div className="flex items-start justify-between p-3.5 rounded-2xl hover:bg-neutral-50 transition-colors">
              <div className="flex items-start space-x-3.5 flex-1 pr-4">
                <div className={`p-2 rounded-xl mt-0.5 ${pushEnabled ? 'bg-amber-100 text-amber-700' : 'bg-neutral-100 text-neutral-500'}`}>
                  <Bell className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Notificações Push</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Receba notificações de postagens importantes, curtidas, comentários e novos eventos, mesmo com o aplicativo fechado.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('push', pushEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 cursor-pointer ${pushEnabled ? 'bg-orange-500' : 'bg-slate-200'}`}
              >
                <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transition-transform ${pushEnabled ? 'translate-x-5.5' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* 2. Contacts Access */}
            <div className="flex items-start justify-between p-3.5 rounded-2xl hover:bg-neutral-50 transition-colors">
              <div className="flex items-start space-x-3.5 flex-1 pr-4">
                <div className={`p-2 rounded-xl mt-0.5 ${contactsPermission ? 'bg-orange-100 text-orange-700' : 'bg-neutral-100 text-neutral-500'}`}>
                  <Users className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Acesso a Contatos</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Acesse sua agenda de contatos local para convidar jovens e conectar-se com outros membros da paróquia.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('contacts', contactsPermission)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 cursor-pointer ${contactsPermission ? 'bg-orange-500' : 'bg-slate-200'}`}
              >
                <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transition-transform ${contactsPermission ? 'translate-x-5.5' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* 3. Photos Access */}
            <div className="flex items-start justify-between p-3.5 rounded-2xl hover:bg-neutral-50 transition-colors">
              <div className="flex items-start space-x-3.5 flex-1 pr-4">
                <div className={`p-2 rounded-xl mt-0.5 ${photoPermission ? 'bg-blue-100 text-blue-700' : 'bg-neutral-100 text-neutral-500'}`}>
                  <Camera className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Acesso à Galeria de Fotos</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Acesso para selecionar e carregar fotos em suas postagens, chats de grupos e foto de perfil de membro.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('photos', photoPermission)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 cursor-pointer ${photoPermission ? 'bg-orange-500' : 'bg-slate-200'}`}
              >
                <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transition-transform ${photoPermission ? 'translate-x-5.5' : 'translate-x-1'}`} />
              </button>
            </div>

            {/* 4. Files Access */}
            <div className="flex items-start justify-between p-3.5 rounded-2xl hover:bg-neutral-50 transition-colors">
              <div className="flex items-start space-x-3.5 flex-1 pr-4">
                <div className={`p-2 rounded-xl mt-0.5 ${filesPermission ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-500'}`}>
                  <FolderOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Acesso a Arquivos do Dispositivo</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    Acesso aos arquivos locais do celular ou computador para anexar documentos, áudios e comprovantes.
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleToggle('files', filesPermission)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center shrink-0 cursor-pointer ${filesPermission ? 'bg-orange-500' : 'bg-slate-200'}`}
              >
                <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transition-transform ${filesPermission ? 'translate-x-5.5' : 'translate-x-1'}`} />
              </button>
            </div>

          </div>

          {/* Action button */}
          <div className="pt-4 border-t border-neutral-100 flex items-center justify-end">
            <button
              onClick={onClose}
              className="rounded-xl bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs uppercase tracking-wider px-6 py-2.5 transition-all shadow-md shadow-slate-100 cursor-pointer"
            >
              Salvar Configurações
            </button>
          </div>

        </div>

      </div>

      {/* INNER MODAL: INDIVIDUAL ACCESS WARNING ALERT */}
      {promptType && promptDetails && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in zoom-in-95 duration-200">
          <div className="w-full max-w-sm bg-slate-900 border border-white/10 rounded-3xl p-6 text-center text-white shadow-2xl">
            <div className="mx-auto h-16 w-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              {promptDetails.icon}
            </div>
            
            <h3 className="font-display font-black text-base text-white mb-2 tracking-tight">
              {promptDetails.title}
            </h3>
            
            <p className="text-xs text-neutral-400 leading-relaxed mb-6">
              {promptDetails.description}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPromptType(null)}
                className="rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-black text-neutral-300 hover:bg-white/10 transition-all cursor-pointer"
              >
                Não Permitir
              </button>
              <button
                onClick={handleGrantPermission}
                className="rounded-xl bg-orange-500 py-2.5 text-xs font-black text-white hover:bg-orange-600 transition-all shadow-md shadow-orange-900/30 cursor-pointer"
              >
                Permitir Acesso
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
