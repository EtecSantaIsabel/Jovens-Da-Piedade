import React, { useState } from 'react';
import { 
  Users, 
  ArrowLeft, 
  UserPlus, 
  UserMinus, 
  Music,
  Tv,
  BookOpen,
  HeartHandshake,
  Plus,
  X,
  ExternalLink,
  Shield,
  FileText,
  Trash2,
  Edit2,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  Link,
  Video,
  ClipboardList
} from 'lucide-react';
import { Group, Member } from '../types';
import { toggleGroupMembership, deleteGroup, updateGroup } from '../lib/dbService';

interface GroupsProps {
  groups: Group[];
  currentUser: Member;
  allMembers: Member[];
  onSelectMember: (id: string) => void;
  setCurrentTab: (tab: string) => void;
  onCreateGroup?: (
    name: string,
    description: string,
    category: string,
    imageUrl?: string,
    rules?: string,
    whatsappUrl?: string
  ) => Promise<void>;
}

export default function Groups({
  groups,
  currentUser,
  allMembers,
  onSelectMember,
  setCurrentTab,
  onCreateGroup
}: GroupsProps) {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  // Sync selectedGroup real-time changes
  React.useEffect(() => {
    if (selectedGroup) {
      const updated = groups.find(g => g.id === selectedGroup.id);
      if (updated) {
        setSelectedGroup(updated);
      } else {
        setSelectedGroup(null); // Deleted from database
      }
    }
  }, [groups]);
  
  // Create Group Form States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [newGroupCategory, setNewGroupCategory] = useState('Música');
  const [newGroupRules, setNewGroupRules] = useState('');
  const [newGroupWhatsappUrl, setNewGroupWhatsappUrl] = useState('');
  const [newGroupImageUrl, setNewGroupImageUrl] = useState('');
  const [isSubmittingGroup, setIsSubmittingGroup] = useState(false);

  // Edit Group Form States
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editGroupName, setEditGroupName] = useState('');
  const [editGroupDescription, setEditGroupDescription] = useState('');
  const [editGroupCategory, setEditGroupCategory] = useState('');
  const [editGroupRules, setEditGroupRules] = useState('');
  const [editGroupWhatsappUrl, setEditGroupWhatsappUrl] = useState('');
  const [editGroupImageUrl, setEditGroupImageUrl] = useState('');
  const [editGroupMeetingDays, setEditGroupMeetingDays] = useState('');
  const [editGroupActivities, setEditGroupActivities] = useState('');
  const [editGroupLinks, setEditGroupLinks] = useState('');
  const [editGroupVideos, setEditGroupVideos] = useState('');
  const [editGroupRecados, setEditGroupRecados] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Confirm delete states
  const [groupToDelete, setGroupToDelete] = useState<Group | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, target: 'create' | 'edit') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (target === 'create') {
          setNewGroupImageUrl(reader.result as string);
        } else {
          setEditGroupImageUrl(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupDescription.trim() || !onCreateGroup || !newGroupWhatsappUrl.trim()) {
      alert("O Link de convite do grupo do WhatsApp é obrigatório!");
      return;
    }

    try {
      setIsSubmittingGroup(true);
      await onCreateGroup(
        newGroupName.trim(), 
        newGroupDescription.trim(), 
        newGroupCategory,
        newGroupImageUrl || undefined,
        newGroupRules.trim() || undefined,
        newGroupWhatsappUrl.trim()
      );
      // Reset form states
      setNewGroupName('');
      setNewGroupDescription('');
      setNewGroupCategory('Música');
      setNewGroupRules('');
      setNewGroupWhatsappUrl('');
      setNewGroupImageUrl('');
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Erro ao criar grupo:", err);
    } finally {
      setIsSubmittingGroup(false);
    }
  };

  const handleEditGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroup) return;
    if (!editGroupName.trim() || !editGroupDescription.trim() || !editGroupWhatsappUrl.trim()) {
      alert("O link do WhatsApp, nome e descrição são obrigatórios!");
      return;
    }

    try {
      setIsSavingEdit(true);
      const updated: Group = {
        ...selectedGroup,
        name: editGroupName.trim(),
        description: editGroupDescription.trim(),
        category: editGroupCategory,
        rules: editGroupRules.trim() || undefined,
        whatsappUrl: editGroupWhatsappUrl.trim(),
        imageUrl: editGroupImageUrl.trim() || undefined,
        meetingDays: editGroupMeetingDays.trim() || undefined,
        activities: editGroupActivities.trim() || undefined,
        links: editGroupLinks.trim() || undefined,
        videos: editGroupVideos.trim() || undefined,
        recados: editGroupRecados.trim() || undefined
      };
      await updateGroup(updated);
      setSelectedGroup(updated);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Erro ao atualizar grupo:", err);
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleParticipation = async (group: Group) => {
    try {
      await toggleGroupMembership(group.id, currentUser.id);
    } catch (error) {
      console.error("Erro ao alterar participação:", error);
    }
  };

  const getGroupIcon = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'música':
        return <Music className="h-6 w-6 text-orange-500" />;
      case 'teatro':
      case 'artes':
        return <Tv className="h-6 w-6 text-pink-500" />;
      case 'serviço':
      case 'comunidade':
        return <HeartHandshake className="h-6 w-6 text-teal-500" />;
      default:
        return <BookOpen className="h-6 w-6 text-sky-500" />;
    }
  };

  const getRoleBadgeStyles = (role?: string) => {
    switch (role) {
      case 'Administrador':
        return 'bg-red-50 text-red-700 ring-1 ring-red-100';
      case 'Líder':
        return 'bg-orange-50 text-orange-700 ring-1 ring-orange-100';
      default:
        return 'bg-slate-50 text-slate-700 ring-1 ring-slate-100';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {selectedGroup ? (
        // 1. DETAILED GROUP VIEW (WITH INFORMATION BOARD IN PASTEL COLORS)
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 animate-in fade-in duration-200">
          
          {/* Main Details and Pastel Information Board */}
          <div className="lg:col-span-8 space-y-6">
            <div className="border border-wine/10 bg-white rounded-[2.5rem] p-6 sm:p-8 shadow-sm space-y-6">
              
              {/* Back & Title Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-wine/10 pb-6">
                <div className="flex items-center space-x-3.5">
                  <button
                    onClick={() => setSelectedGroup(null)}
                    className="p-2.5 hover:bg-wine-light/20 rounded-xl text-slate-500 hover:text-wine transition-colors cursor-pointer"
                    title="Voltar para grupos"
                  >
                    <ArrowLeft className="h-5 w-5 stroke-[2.5]" />
                  </button>
                  <div>
                    <h3 className="font-display font-black text-slate-800 text-xl flex items-center gap-2">
                      {selectedGroup.name}
                    </h3>
                    <p className="text-xs font-bold text-slate-400 mt-0.5">
                      {selectedGroup.members?.length || 0} participantes • Categoria: {selectedGroup.category}
                    </p>
                  </div>
                </div>

                {/* Group Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Join/Leave button inside app */}
                  <button
                    onClick={() => handleToggleParticipation(selectedGroup)}
                    className={`flex items-center justify-center space-x-1.5 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                      selectedGroup.members?.includes(currentUser.id)
                        ? 'border border-red-100 bg-red-50/50 text-red-600 hover:bg-red-50'
                        : 'bg-wine text-white hover:bg-wine-hover'
                    }`}
                  >
                    {selectedGroup.members?.includes(currentUser.id) ? (
                      <>
                        <UserMinus className="h-3.5 w-3.5" />
                        <span>Sair do Grupo</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Participar</span>
                      </>
                    )}
                  </button>

                  {/* Leader / Admin Edit Group Trigger */}
                  {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
                    <button
                      onClick={() => {
                        setEditGroupName(selectedGroup.name);
                        setEditGroupDescription(selectedGroup.description);
                        setEditGroupCategory(selectedGroup.category);
                        setEditGroupRules(selectedGroup.rules || '');
                        setEditGroupWhatsappUrl(selectedGroup.whatsappUrl || '');
                        setEditGroupImageUrl(selectedGroup.imageUrl || '');
                        setEditGroupMeetingDays(selectedGroup.meetingDays || '');
                        setEditGroupActivities(selectedGroup.activities || '');
                        setEditGroupLinks(selectedGroup.links || '');
                        setEditGroupVideos(selectedGroup.videos || '');
                        setEditGroupRecados(selectedGroup.recados || '');
                        setIsEditModalOpen(true);
                      }}
                      className="flex items-center justify-center space-x-1 px-4 py-2.5 rounded-xl text-xs font-bold border border-wine/10 bg-wine-light/5 text-wine hover:bg-wine-light/25 transition-all cursor-pointer"
                      title="Editar quadro de informações"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </button>
                  )}

                  {/* Administrator & Leader Delete Group Option */}
                  {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
                    <button
                      onClick={() => setGroupToDelete(selectedGroup)}
                      className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-all shadow-sm cursor-pointer"
                      title="Excluir grupo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Excluir</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Group Hero Photo if present */}
              {selectedGroup.imageUrl ? (
                <div className="h-52 sm:h-72 w-full overflow-hidden rounded-[2rem] border border-wine/10 shadow-inner">
                  <img
                    src={selectedGroup.imageUrl}
                    alt={selectedGroup.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="h-44 w-full bg-gradient-to-br from-wine-light/5 to-gold-light/20 rounded-[2rem] flex flex-col items-center justify-center text-wine border border-dashed border-wine/20">
                  {getGroupIcon(selectedGroup.category)}
                  <span className="text-[11px] font-bold text-slate-400 mt-2">Sem imagem de capa</span>
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <h4 className="font-display font-black text-slate-800 text-sm flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-wine" />
                  <span>Sobre o Grupo</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">
                  {selectedGroup.description}
                </p>
              </div>

              {/* WHATSAPP CONVITE BANNER */}
              <div className="p-5 rounded-[2rem] bg-emerald-50/50 border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div className="space-y-1">
                  <p className="text-xs font-black text-emerald-800 uppercase tracking-wider">Acesse o Grupo no WhatsApp</p>
                  <p className="text-[11px] text-emerald-600 font-semibold leading-normal max-w-md">
                    Este grupo organiza suas atividades pastorais e encontros através de conversas no WhatsApp. Clique no botão ao lado para ingressar.
                  </p>
                </div>
                <a
                  href={selectedGroup.whatsappUrl || "https://chat.whatsapp.com/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs px-6 py-3 rounded-xl shadow-md shadow-emerald-200 transition-all hover:scale-102 cursor-pointer shrink-0"
                >
                  <span>Entrar no WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* THE INFORMATION BOARD (PASTEL HIGHLIGHTER TILES) */}
              <div className="space-y-4 pt-4 border-t border-wine/10">
                <h4 className="font-display font-black text-slate-800 text-sm uppercase tracking-wider text-slate-400">
                  📌 Quadro de Avisos e Atividades (Estilo Canetinha de Marca-Texto)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* TILE 1: RECADOS (Rosa Pastel) */}
                  <div className="p-5 rounded-3xl bg-rose-50 border-2 border-rose-100 text-rose-950 space-y-2.5 shadow-sm">
                    <h5 className="font-display font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 text-rose-800">
                      <ClipboardList className="h-4 w-4 text-rose-600" />
                      <span>Recados do Líder</span>
                    </h5>
                    <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                      {selectedGroup.recados || "Nenhum recado importante cadastrado no momento. Fique atento!"}
                    </p>
                  </div>

                  {/* TILE 2: DIAS DE ENCONTRO (Amarelo/Ouro Pastel) */}
                  <div className="p-5 rounded-3xl bg-amber-50 border-2 border-amber-100 text-amber-950 space-y-2.5 shadow-sm">
                    <h5 className="font-display font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 text-amber-800">
                      <Calendar className="h-4 w-4 text-amber-600" />
                      <span>Dias e Horários de Encontro</span>
                    </h5>
                    <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                      {selectedGroup.meetingDays || "A definir pelo ministério de jovens."}
                    </p>
                  </div>

                  {/* TILE 3: ATIVIDADES EXECUTADAS (Verde Pastel) */}
                  <div className="p-5 rounded-3xl bg-emerald-50 border-2 border-emerald-100 text-emerald-950 space-y-2.5 shadow-sm">
                    <h5 className="font-display font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 text-emerald-800">
                      <Layers className="h-4 w-4 text-emerald-600" />
                      <span>Atividades Desenvolvidas</span>
                    </h5>
                    <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                      {selectedGroup.activities || "Projetos, ações de graça, apoios pastorais e retiros espirituais."}
                    </p>
                  </div>

                  {/* TILE 4: LINKS ÚTEIS (Azul Pastel) */}
                  <div className="p-5 rounded-3xl bg-sky-50 border-2 border-sky-100 text-sky-950 space-y-2.5 shadow-sm">
                    <h5 className="font-display font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 text-sky-800">
                      <Link className="h-4 w-4 text-sky-600" />
                      <span>Links Úteis & Documentos</span>
                    </h5>
                    <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                      {selectedGroup.links || "Nenhum link ou documento extra disponível ainda."}
                    </p>
                  </div>

                  {/* TILE 5: VÍDEOS (Roxo Pastel) */}
                  <div className="p-5 rounded-3xl bg-purple-50 border-2 border-purple-100 text-purple-950 space-y-2.5 shadow-sm sm:col-span-2">
                    <h5 className="font-display font-black text-xs uppercase tracking-wider flex items-center space-x-1.5 text-purple-800">
                      <Video className="h-4 w-4 text-purple-600" />
                      <span>Vídeos Recomendados / Repertórios</span>
                    </h5>
                    <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                      {selectedGroup.videos || "Nenhum link de vídeo ou playlist cadastrado."}
                    </p>
                  </div>

                </div>
              </div>

              {/* Group Rules */}
              {selectedGroup.rules && (
                <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-3">
                  <h4 className="font-display font-black text-slate-800 text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-wine" />
                    <span>Regras & Diretrizes do Grupo</span>
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-semibold whitespace-pre-wrap">
                    {selectedGroup.rules}
                  </p>
                </div>
              )}

            </div>
          </div>

          {/* Group Details Sidebar (Members list) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Leaders Card */}
            <div className="rounded-[2.5rem] border border-wine/10 bg-white p-6 shadow-sm">
              <h4 className="font-display font-black text-slate-800 text-xs uppercase tracking-wider text-slate-400">Líderes do Grupo</h4>
              <div className="mt-4 space-y-3">
                {allMembers
                  .filter(m => selectedGroup.members?.includes(m.id) && (m.role === 'Líder' || m.role === 'Administrador'))
                  .map(m => (
                    <div 
                      key={m.id} 
                      className="flex items-center space-x-2.5 cursor-pointer hover:opacity-85"
                      onClick={() => {
                        onSelectMember(m.id);
                        setCurrentTab('members');
                      }}
                    >
                      <img src={m.photoUrl} alt={m.name} className="h-8 w-8 rounded-xl object-cover ring-1 ring-wine/20" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-700 leading-tight">{m.name}</p>
                        <span className="text-[8px] text-wine font-extrabold">{m.role}</span>
                      </div>
                    </div>
                  ))}
                {allMembers.filter(m => selectedGroup.members?.includes(m.id) && (m.role === 'Líder' || m.role === 'Administrador')).length === 0 && (
                  <p className="text-[10px] text-slate-400 italic font-semibold">Nenhum líder registrado ainda.</p>
                )}
              </div>
            </div>

            {/* Participants Card */}
            <div className="rounded-[2.5rem] border border-wine/10 bg-white p-6 shadow-sm flex flex-col max-h-[50vh]">
              <h4 className="font-display font-black text-slate-800 text-xs uppercase tracking-wider text-slate-400 mb-4">
                Participantes ({selectedGroup.members?.length || 0})
              </h4>
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {allMembers
                  .filter(m => selectedGroup.members?.includes(m.id))
                  .map(member => (
                    <div 
                      key={member.id}
                      onClick={() => {
                        onSelectMember(member.id);
                        setCurrentTab('members');
                      }}
                      className="flex items-center space-x-3 cursor-pointer hover:bg-wine-light/10 p-1.5 rounded-xl transition-colors"
                    >
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        className="h-7.5 w-7.5 rounded-xl object-cover ring-1 ring-wine/20"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-slate-700 truncate leading-none">{member.name}</p>
                        <span className={`inline-block mt-1 text-[8px] font-black uppercase tracking-wider px-1 rounded ${getRoleBadgeStyles(member.role)}`}>
                          {member.role}
                        </span>
                      </div>
                    </div>
                  ))}
                {allMembers.filter(m => selectedGroup.members?.includes(m.id)).length === 0 && (
                  <p className="text-[10px] text-slate-400 italic text-center py-6">Nenhum membro ativo.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      ) : (
        // 2. GROUPS GRID VIEW (LIST OF ALL GROUPS)
        <div className="space-y-8 animate-in fade-in duration-200">
          
          <div className="border-b border-wine/10 pb-6">
            <span className="inline-flex items-center space-x-1 rounded-full bg-wine-light/20 px-3 py-1 text-xs font-bold text-wine ring-1 ring-wine/20 mb-3 uppercase tracking-wider">
              <Users className="h-3.5 w-3.5 text-wine" />
              <span>Grupos Paroquiais</span>
            </span>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-black tracking-tight text-slate-800 uppercase">
                  Grupos de Jovens
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-500">
                  Explore e integre-se aos nossos grupos de música, teatro, estudo bíblico e ação pastoral.
                </p>
              </div>
              
              {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="flex items-center justify-center space-x-2 rounded-2xl bg-wine px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-wine-light hover:bg-wine-hover transition-all hover:scale-102 active:scale-98 shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <Plus className="h-4 w-4 stroke-[3]" />
                  <span>Criar Grupo</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {groups.map((group) => {
              const isJoined = group.members?.includes(currentUser.id);
              return (
                <div 
                  key={group.id}
                  id={`group-card-${group.id}`}
                  className="group overflow-hidden rounded-[2.5rem] border border-wine/10 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Header area */}
                    <div className="flex items-start justify-between">
                      <div className="p-3 bg-wine-light/25 rounded-2xl group-hover:scale-105 transition-transform flex items-center justify-center text-wine">
                        {getGroupIcon(group.category)}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-extrabold text-slate-400 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-full">
                          {group.members?.length || 0} Integrantes
                        </span>
                        
                        {/* Administrator Group Deletion Option */}
                        {currentUser.role === 'Administrador' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setGroupToDelete(group);
                            }}
                            className="p-1.5 rounded-lg border border-red-100 bg-white hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors cursor-pointer"
                            title="Excluir grupo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Group Image if exists in card */}
                    {group.imageUrl && (
                      <div className="h-32 w-full overflow-hidden rounded-2xl border border-wine/5 shadow-inner">
                        <img src={group.imageUrl} alt={group.name} className="h-full w-full object-cover" />
                      </div>
                    )}

                    {/* Title and Description */}
                    <div>
                      <h3 className="font-display font-black text-slate-800 text-lg group-hover:text-wine transition-colors">
                        {group.name}
                      </h3>
                      <p className="mt-2 text-xs text-slate-500 leading-relaxed font-semibold line-clamp-2">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="mt-6 pt-5 border-t border-wine/10 flex items-center justify-between gap-3">
                    <button
                      onClick={() => handleToggleParticipation(group)}
                      className={`flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        isJoined
                          ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100/55'
                          : 'bg-wine-light/30 text-wine border border-wine/10 hover:bg-wine-light/50'
                      }`}
                    >
                      {isJoined ? (
                        <>
                          <UserMinus className="h-3.5 w-3.5" />
                          <span>Sair do Grupo</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Participar</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setSelectedGroup(group)}
                      className="flex items-center space-x-2 rounded-xl bg-wine px-5 py-2 text-xs font-black text-white hover:bg-wine-hover transition-all shadow-md shadow-wine-light cursor-pointer"
                    >
                      <span>Quadro de Avisos</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* 3. CREATE GROUP MODAL WITH WHATSAPP LINK & DEVICE FILE UPLOAD */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg my-auto overflow-hidden rounded-[2.5rem] bg-white border border-wine/10 p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-wine/10 pb-4 mb-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-wine text-white shadow-lg shadow-wine-light font-bold text-lg">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-black text-slate-800 text-base">Criar Novo Grupo</h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">Configure um canal de integração no WhatsApp</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Nome do Grupo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Ministério de Canto, Grupo de Teatro..."
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={newGroupCategory}
                    onChange={(e) => setNewGroupCategory(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine cursor-pointer"
                  >
                    <option value="Música">Música e Canto</option>
                    <option value="Teologia">Teologia e Estudos</option>
                    <option value="Comunidade">Ação Comunitária</option>
                    <option value="Artes">Teatro e Artes</option>
                    <option value="Esporte">Esportes e Lazer</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                    Link do Grupo WhatsApp *OBRIGATÓRIO*
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://chat.whatsapp.com/..."
                    value={newGroupWhatsappUrl}
                    onChange={(e) => setNewGroupWhatsappUrl(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine"
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Foto do Capa do Grupo (Opcional)
                </label>
                <div className="flex items-center space-x-3">
                  {newGroupImageUrl ? (
                    <img src={newGroupImageUrl} alt="Group Preview" className="h-12 w-12 rounded-xl object-cover border border-wine/10 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                      Foto
                    </div>
                  )}
                  <label className="flex-1 flex items-center justify-center space-x-2 cursor-pointer border border-dashed border-wine/20 hover:border-wine hover:bg-wine-light/20 rounded-xl py-3 px-4 text-xs font-bold text-slate-600 transition-colors">
                    <span>Escolher imagem do dispositivo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, 'create')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Descrição / Objetivo
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Descreva resumidamente os objetivos..."
                  value={newGroupDescription}
                  onChange={(e) => setNewGroupDescription(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Regras e Diretrizes (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Respeitar os membros, proibido links externos..."
                  value={newGroupRules}
                  onChange={(e) => setNewGroupRules(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-wine/10">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-100 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingGroup || !newGroupName.trim() || !newGroupDescription.trim() || !newGroupWhatsappUrl.trim()}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-wine px-6 py-2.5 text-xs font-black text-white shadow-lg shadow-wine-light hover:bg-wine-hover transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmittingGroup ? 'Criando...' : 'Criar Grupo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT GROUP MODAL FOR LEADERS & ADMINS */}
      {isEditModalOpen && selectedGroup && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg my-auto overflow-hidden rounded-[2.5rem] bg-white border border-wine/10 p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-wine/10 pb-4 mb-6">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-wine text-white shadow-lg shadow-wine-light font-bold text-lg">
                  <Edit2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-black text-slate-800 text-base">Editar Informações e Avisos</h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">Altere as canetinhas de destaque no mural</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleEditGroupSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Nome do Grupo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome do grupo..."
                  value={editGroupName}
                  onChange={(e) => setEditGroupName(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={editGroupCategory}
                    onChange={(e) => setEditGroupCategory(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine cursor-pointer"
                  >
                    <option value="Música">Música e Canto</option>
                    <option value="Teologia">Teologia e Estudos</option>
                    <option value="Comunidade">Ação Comunitária</option>
                    <option value="Artes">Teatro e Artes</option>
                    <option value="Esporte">Esportes e Lazer</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                    Link do WhatsApp (Grupo)
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://chat.whatsapp.com/..."
                    value={editGroupWhatsappUrl}
                    onChange={(e) => setEditGroupWhatsappUrl(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Foto de Capa do Grupo (Opcional)
                </label>
                <div className="flex items-center space-x-3">
                  {editGroupImageUrl ? (
                    <img src={editGroupImageUrl} alt="Group Preview" className="h-12 w-12 rounded-xl object-cover border border-wine/10 shrink-0" />
                  ) : (
                    <div className="h-12 w-12 rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                      Foto
                    </div>
                  )}
                  <label className="flex-1 flex items-center justify-center space-x-2 cursor-pointer border border-dashed border-wine/20 hover:border-wine hover:bg-wine-light/20 rounded-xl py-3 px-4 text-xs font-bold text-slate-600 transition-colors">
                    <span>Substituir imagem do dispositivo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, 'edit')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Descrição do Grupo
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Objetivos do grupo..."
                  value={editGroupDescription}
                  onChange={(e) => setEditGroupDescription(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine resize-none"
                />
              </div>

              {/* 🖍️ PASTEL MARKER FIELDS */}
              <div className="border-t border-dashed border-wine/20 pt-3 space-y-3">
                <p className="text-[10px] font-black uppercase text-wine tracking-wider">🖍️ Edição das Canetinhas de Marca-Texto (Quadro)</p>
                
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Recados do Líder (Rosa)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Insira avisos urgentes ou direcionamentos..."
                    value={editGroupRecados}
                    onChange={(e) => setEditGroupRecados(e.target.value)}
                    className="w-full rounded-xl border border-rose-200 bg-rose-50/30 px-3 py-2 text-xs outline-none focus:border-rose-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Dias de Encontro (Amarelo)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Sábados às 18h no Salão Paroquial..."
                    value={editGroupMeetingDays}
                    onChange={(e) => setEditGroupMeetingDays(e.target.value)}
                    className="w-full rounded-xl border border-amber-200 bg-amber-50/30 px-3 py-2 text-xs outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Atividades Executadas (Verde)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ex: Animação litúrgica, ensaios semanais..."
                    value={editGroupActivities}
                    onChange={(e) => setEditGroupActivities(e.target.value)}
                    className="w-full rounded-xl border border-emerald-200 bg-emerald-50/30 px-3 py-2 text-xs outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Links Úteis & Documentos (Azul)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Insira links, termos, autorizações..."
                    value={editGroupLinks}
                    onChange={(e) => setEditGroupLinks(e.target.value)}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/30 px-3 py-2 text-xs outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
                    Vídeos Recomendados / Repertórios (Roxo)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Insira links de playlists, vídeos do YouTube..."
                    value={editGroupVideos}
                    onChange={(e) => setEditGroupVideos(e.target.value)}
                    className="w-full rounded-xl border border-purple-200 bg-purple-50/30 px-3 py-2 text-xs outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                  Regras Gerais (Opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Diretrizes do grupo..."
                  value={editGroupRules}
                  onChange={(e) => setEditGroupRules(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-3 text-xs outline-none transition-all focus:border-wine resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-wine/10 sticky bottom-0 bg-white">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-100 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editGroupName.trim() || !editGroupDescription.trim()}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-wine px-6 py-2.5 text-xs font-black text-white shadow-lg shadow-wine-light hover:bg-wine-hover transition-all disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSavingEdit ? 'Salvando...' : 'Salvar Quadro'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {groupToDelete && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[2.5rem] bg-white p-6 shadow-2xl border border-red-100 my-auto animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4 animate-pulse">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="font-display font-black text-slate-800 text-lg leading-tight">Excluir Grupo?</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Você tem certeza de que deseja excluir o grupo "{groupToDelete.name}"? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={() => setGroupToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  try {
                    await deleteGroup(groupToDelete.id);
                    if (selectedGroup?.id === groupToDelete.id) {
                      setSelectedGroup(null);
                    }
                  } catch (err) {
                    console.error("Erro ao excluir grupo:", err);
                  } finally {
                    setGroupToDelete(null);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 shadow-md shadow-red-200 cursor-pointer"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
