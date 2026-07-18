import React, { useState } from 'react';
import { 
  Instagram, 
  Mail, 
  Calendar, 
  Edit3, 
  X, 
  BookOpen, 
  Image as ImageIcon, 
  Users, 
  ChevronRight, 
  ArrowLeft,
  Trash2
} from 'lucide-react';
import { Member, Post, Photo } from '../types';
import { updateMemberProfile, deleteMember, toggleFollowMember } from '../lib/dbService';

interface ProfilesProps {
  members: Member[];
  currentUser: Member;
  posts: Post[];
  photos: Photo[];
  selectedMemberId: string | null;
  setSelectedMemberId: (id: string | null) => void;
}

export default function Profiles({
  members,
  currentUser,
  posts,
  photos,
  selectedMemberId,
  setSelectedMemberId
}: ProfilesProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'posts' | 'photos'>('posts');
  const [searchQuery, setSearchQuery] = useState('');
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);

  // Edit Profile Form States
  const [editName, setEditName] = useState(currentUser.name);
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [editInstagram, setEditInstagram] = useState(currentUser.instagram || '');
  const [editPhotoUrl, setEditPhotoUrl] = useState(currentUser.photoUrl);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Sync edit profile form state with currentUser changes
  React.useEffect(() => {
    setEditName(currentUser.name);
    setEditBio(currentUser.bio || '');
    setEditInstagram(currentUser.instagram || '');
    setEditPhotoUrl(currentUser.photoUrl);
  }, [currentUser]);

  // Resolution for the selected member profile view (all roles can view any profile)
  const selectedMember = selectedMemberId
    ? (members.find((m) => m.id === selectedMemberId) || null)
    : null;

  const filteredMembers = members.filter((member) => {
    const query = searchQuery.trim().toLowerCase();
    return (
      member.name.toLowerCase().includes(query) ||
      (member.bio && member.bio.toLowerCase().includes(query)) ||
      (member.role && member.role.toLowerCase().includes(query))
    );
  });

  // Filter posts and photos by author
  const memberPosts = posts.filter((p) => p.authorId === (selectedMember?.id || ''));
  const memberPhotos = photos.filter((ph) => ph.authorId === (selectedMember?.id || ''));

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;

    try {
      setIsSubmitting(true);
      const updatedMember: Member = {
        ...currentUser,
        name: editName.trim(),
        bio: editBio.trim(),
        instagram: editInstagram.trim() || undefined,
        photoUrl: editPhotoUrl.trim()
      };
      await updateMemberProfile(updatedMember);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error("Erro ao atualizar perfil:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* 1. SINGLE PROFILE DETAIL VIEW */}
      {selectedMember ? (
        <div className="space-y-8 animate-in fade-in duration-200">
          
          {/* Back button */}
          {selectedMemberId !== null && (
            <button
              onClick={() => setSelectedMemberId(null)}
              className="flex items-center space-x-2 text-slate-500 hover:text-wine font-bold text-sm cursor-pointer transition-colors"
              id="btn-back-to-members"
            >
              <ArrowLeft className="h-4 w-4 stroke-[3]" />
              <span>Voltar para Membros</span>
            </button>
          )}

          {/* Profile Card Header */}
          <div className="overflow-hidden rounded-[2.5rem] border border-wine/10 bg-white shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
            <img
              src={selectedMember.photoUrl}
              alt={selectedMember.name}
              className="h-28 w-28 rounded-[2rem] object-cover ring-4 ring-wine-light/10 shadow-lg shadow-wine-light shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-black text-slate-800 tracking-tight leading-none">
                  {selectedMember.name}
                </h2>
                <span className="inline-flex items-center rounded-full bg-wine-light/5 px-3 py-1 text-xs font-bold text-wine ring-1 ring-wine/10">
                  {selectedMember.role}
                </span>
              </div>

              {/* Administrative Role Selection Panel */}
              {currentUser.role === 'Administrador' && selectedMember.id !== currentUser.id && (
                <div className="mt-3.5 p-4 bg-wine-light/5 border border-wine/10 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 max-w-xl">
                  <div>
                    <p className="text-[10px] font-black uppercase text-wine tracking-wider">Definir Função do Membro</p>
                    <p className="text-[11px] text-slate-500 font-semibold">Selecione o nível de privilégio e cargo paroquial no aplicativo:</p>
                  </div>
                  <select
                    id="admin-change-member-role"
                    value={selectedMember.role}
                    onChange={async (e) => {
                      const newRole = e.target.value as 'Membro' | 'Líder' | 'Administrador';
                      try {
                        const updated = { ...selectedMember, role: newRole };
                        await updateMemberProfile(updated);
                      } catch (err) {
                        console.error("Erro ao atualizar função:", err);
                      }
                    }}
                    className="rounded-xl border border-wine/10 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-wine cursor-pointer shadow-sm"
                  >
                    <option value="Membro">Membro (Participante)</option>
                    <option value="Líder">Líder (Aulas/Avisos)</option>
                    <option value="Administrador">Administrador (Total)</option>
                  </select>
                </div>
              )}
              
              <p className="mt-3.5 text-sm font-medium text-slate-600 leading-relaxed max-w-xl">
                {selectedMember.bio || 'Este membro ainda não adicionou uma biografia.'}
              </p>

              {/* Followers and Following counters */}
              <div className="mt-4 flex items-center space-x-6 border-y border-slate-100 py-3 max-w-xl">
                <div className="flex items-center space-x-2">
                  <span className="font-black text-sm text-slate-800">{selectedMember.followers?.length || 0}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Seguidores</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-black text-sm text-slate-800">{selectedMember.following?.length || 0}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Seguindo</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 text-xs font-bold text-slate-400">
                <span className="flex items-center space-x-1.5">
                  <Mail className="h-4 w-4 text-slate-300" />
                  <span className="text-slate-500">{selectedMember.email}</span>
                </span>
                {selectedMember.age && (
                  <span className="flex items-center space-x-1.5">
                    <span className="text-slate-300 text-sm">🎂</span>
                    <span className="text-slate-500">{selectedMember.age} anos</span>
                  </span>
                )}
                {selectedMember.instagram && (
                  <a
                    href={`https://instagram.com/${selectedMember.instagram.replace('@', '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-1.5 text-wine hover:text-wine-hover transition-colors"
                  >
                    <Instagram className="h-4 w-4" />
                    <span>{selectedMember.instagram}</span>
                  </a>
                )}
                <span className="flex items-center space-x-1.5">
                  <Calendar className="h-4 w-4 text-slate-300" />
                  <span className="text-slate-500">No grupo desde {formatDate(selectedMember.joinedAt)}</span>
                </span>
              </div>
            </div>

            {/* Edit Profile Trigger (Shown only on personal profile) */}
            {selectedMember.id === currentUser.id && (
              <button
                id="btn-edit-profile"
                onClick={() => {
                  setEditName(currentUser.name);
                  setEditBio(currentUser.bio);
                  setEditInstagram(currentUser.instagram || '');
                  setEditPhotoUrl(currentUser.photoUrl);
                  setIsEditModalOpen(true);
                }}
                className="flex items-center space-x-1.5 rounded-xl border border-wine/10 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-wine-light/10 hover:text-wine transition-all shadow-sm"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Editar Perfil</span>
              </button>
            )}

            {/* Follow/Unfollow Button (Shown on other members' profiles) */}
            {selectedMember.id !== currentUser.id && (
              <button
                id="btn-follow-member"
                onClick={async () => {
                  await toggleFollowMember(currentUser.id, selectedMember.id);
                }}
                className={`flex items-center space-x-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm cursor-pointer ${
                  selectedMember.followers?.includes(currentUser.id)
                    ? 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    : 'bg-wine text-white hover:bg-wine-hover shadow-md shadow-wine-light/20'
                }`}
              >
                <span>{selectedMember.followers?.includes(currentUser.id) ? '✓ Seguindo' : '👤 Seguir'}</span>
              </button>
            )}

            {/* Delete Profile Trigger (Shown to Administrators and Leaders for other profiles) */}
            {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && selectedMember.id !== currentUser.id && (
              <button
                id="btn-delete-profile"
                onClick={() => setMemberToDelete(selectedMember)}
                className="flex items-center space-x-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100 transition-all shadow-sm cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Excluir Membro</span>
              </button>
            )}
          </div>

          {/* Member's Contributions: Postagens */}
          <div className="space-y-6">
            <div className="flex border-b border-wine/10 pb-2">
              <div className="flex items-center space-x-1.5 pb-2 text-xs font-bold uppercase tracking-wider text-wine relative">
                <BookOpen className="h-4 w-4" />
                <span>Postagens do Membro ({memberPosts.length})</span>
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-wine rounded-full" />
              </div>
            </div>

            {memberPosts.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 font-medium">Este membro ainda não publicou nenhuma postagem.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {memberPosts.map((post) => (
                  <div key={post.id} className="rounded-[2rem] border border-wine/10 bg-white p-6 shadow-sm space-y-3">
                    <span className="inline-flex rounded-full bg-wine-light/5 px-2.5 py-0.5 text-[9px] font-bold text-wine uppercase tracking-wider">
                      {post.category}
                    </span>
                    <h4 className="font-display font-bold text-slate-800 text-sm leading-snug">{post.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-medium">{post.content}</p>
                    <p className="text-[10px] text-slate-400 font-bold pt-2">{new Date(post.createdAt).toLocaleDateString('pt-BR')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      ) : (
        // 2. MEMBER GALLERY LIST VIEW
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="border-b border-wine/10 pb-6 mb-6">
            <h2 className="font-display text-2xl font-black tracking-tight text-slate-800">
              Membros do Grupo
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Conheça a juventude da nossa igreja e clique em qualquer perfil para ver suas postagens e fotos.
            </p>
          </div>

          {/* Search bar */}
          <div className="max-w-md">
            <input
              type="text"
              placeholder="Pesquisar membros por nome, função ou biografia..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-wine/10 bg-white px-4 py-3 text-xs outline-none transition-all focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                id={`member-card-${member.id}`}
                onClick={() => setSelectedMemberId(member.id)}
                className="group overflow-hidden rounded-[2.5rem] border border-wine/10 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col items-center text-center relative"
              >
                {/* Profile image with hover circle */}
                <div className="relative h-20 w-20 rounded-[1.5rem] overflow-hidden mb-4 shadow-sm group-hover:scale-103 transition-transform">
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <span className="inline-flex items-center rounded-full bg-wine-light/5 px-3 py-1 text-[9px] font-bold text-wine ring-1 ring-wine/10 mb-3">
                  {member.role}
                </span>

                <h3 className="font-display font-bold text-slate-800 text-sm group-hover:text-wine transition-colors">
                  {member.name}
                </h3>
                
                <p className="mt-2 text-xs text-slate-400 line-clamp-2 max-w-[180px] leading-relaxed font-medium">
                  {member.bio || 'Sem descrição.'}
                </p>

                <div className="mt-4 flex items-center space-x-1.5 text-[10px] font-black text-wine group-hover:translate-x-1 transition-transform">
                  <span>Ver Perfil</span>
                  <ChevronRight className="h-3 w-3 stroke-[3]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-[2.5rem] bg-white p-8 shadow-2xl border border-wine/10 my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-wine/10 pb-4">
              <h3 className="font-display font-black text-slate-800 flex items-center space-x-2">
                <Edit3 className="h-5 w-5 text-wine" />
                <span>Editar Meu Perfil</span>
              </h3>
              <button
                id="close-edit-profile"
                onClick={() => setIsEditModalOpen(false)}
                className="rounded-full p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Seu Nome</label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo..."
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                  id="profile-form-name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Seu Instagram (Opcional)</label>
                <input
                  type="text"
                  placeholder="@exemplo"
                  value={editInstagram}
                  onChange={(e) => setEditInstagram(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                  id="profile-form-insta"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Sua Foto de Usuário</label>
                <div className="flex items-center space-x-2.5">
                  {editPhotoUrl ? (
                    <div className="relative h-11 w-11 rounded-lg overflow-hidden shrink-0 border border-wine/10">
                      <img src={editPhotoUrl} alt="Preview" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-11 w-11 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center shrink-0 text-[10px] text-slate-400">
                      Sem Foto
                    </div>
                  )}
                  <label className="flex-1 flex items-center justify-center space-x-1.5 rounded-xl border border-dashed border-slate-300 hover:border-wine hover:bg-wine-light/20 py-2.5 px-3 text-xs font-bold text-slate-600 cursor-pointer transition-colors">
                    <span>Carregar do Dispositivo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfileImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Biografia (Apresentação)</label>
                <textarea
                  rows={3}
                  placeholder="Conte um pouco sobre quem você é, seus dons e o que gosta de fazer no grupo..."
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                  id="profile-form-bio"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-wine/10">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="submit-profile"
                  className="rounded-xl bg-wine hover:bg-wine-hover px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-wine-light hover:opacity-95 disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : 'Salvar Perfil'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM MEMBER DELETION MODAL */}
      {memberToDelete && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[2.5rem] bg-white p-6 shadow-2xl border border-red-100 my-auto animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4 animate-pulse">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="font-display font-black text-slate-800 text-lg leading-tight">Excluir Membro?</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Você tem certeza de que deseja remover permanentemente "{memberToDelete.name}" do aplicativo? Todos os seus dados de liderança e perfil serão removidos.
            </p>
            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={() => setMemberToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  try {
                    await deleteMember(memberToDelete.id, memberToDelete.email);
                    setSelectedMemberId(null);
                  } catch (err) {
                    console.error("Erro ao excluir membro:", err);
                  } finally {
                    setMemberToDelete(null);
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
