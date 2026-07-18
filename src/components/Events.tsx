import React, { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Plus, 
  X, 
  Users, 
  CheckCircle, 
  Bell, 
  BellOff,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { Event, Member } from '../types';
import { toggleEventAttendance, deleteEvent } from '../lib/dbService';

interface EventsProps {
  events: Event[];
  currentUser: Member;
  allMembers: Member[];
  onCreateEvent: (
    title: string,
    description: string,
    date: string,
    time: string,
    location: string,
    imageUrl?: string,
    isImportant?: boolean
  ) => Promise<void>;
  pushEnabled: boolean;
  setPushEnabled: (enabled: boolean) => void;
}

export default function Events({
  events,
  currentUser,
  allMembers,
  onCreateEvent,
  pushEnabled,
  setPushEnabled
}: EventsProps) {
  const [filter, setFilter] = useState<'all' | 'important'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Event Form States
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newIsImportant, setNewIsImportant] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);

  const handleEventImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Request/simulate push permissions
  const togglePushNotifications = () => {
    if (!pushEnabled) {
      // Simulate standard browser notification permission
      if (Notification.permission !== "granted" && typeof window !== "undefined" && "Notification" in window) {
        window.Notification.requestPermission().then(permission => {
          if (permission === "granted") {
            setPushEnabled(true);
            new window.Notification("Notificações Ativas!", {
              body: "Você receberá alertas em tempo real sobre eventos importantes do grupo de jovens.",
              icon: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=150"
            });
          } else {
            // Fallback in-app simulation
            setPushEnabled(true);
          }
        });
      } else {
        setPushEnabled(true);
      }
    } else {
      setPushEnabled(false);
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (filter === 'important') return ev.isImportant;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim() || !newDate || !newTime || !newLocation.trim()) return;

    try {
      setIsSubmitting(true);
      await onCreateEvent(
        newTitle.trim(),
        newDescription.trim(),
        newDate,
        newTime,
        newLocation.trim(),
        newImageUrl.trim() || undefined,
        newIsImportant
      );
      
      // Reset
      setNewTitle('');
      setNewDescription('');
      setNewDate('');
      setNewTime('');
      setNewLocation('');
      setNewImageUrl('');
      setNewIsImportant(false);
      setIsModalOpen(false);

      // Simulate sending real push notification if enabled
      if (pushEnabled && typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
        new window.Notification("📅 Novo Evento Cadastrado!", {
          body: `Participe de: ${newTitle.trim()} no dia ${newDate.split('-').reverse().join('/')}`,
          icon: newImageUrl.trim() || "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=150"
        });
      }
    } catch (err) {
      console.error("Erro ao criar evento:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMemberPhotoById = (id: string) => {
    const found = allMembers.find(m => m.id === id);
    return found?.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200";
  };

  const getMemberNameById = (id: string) => {
    const found = allMembers.find(m => m.id === id);
    return found?.name || id;
  };

  const formatDate = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return date.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Banner de Controle de Notificações */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-[2rem] bg-wine-light/10 border border-wine/10 p-6 shadow-sm">
        <div className="flex items-start space-x-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-wine text-white shadow-lg shadow-wine-light">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-black text-slate-800 text-sm">
              Sistema de Notificações Push Ativo
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
              Ative as notificações para receber avisos imediatos no seu navegador sobre novos retiros, cultos importantes e alterações nos eventos do nosso grupo de jovens!
            </p>
          </div>
        </div>
        <button
          id="btn-toggle-push"
          onClick={togglePushNotifications}
          className={`flex items-center justify-center space-x-2 rounded-2xl px-5 py-3 text-xs font-black transition-all shadow-md ${
            pushEnabled
              ? 'bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700'
              : 'bg-white text-slate-700 border border-wine/10 hover:bg-wine-light/10 hover:text-wine'
          }`}
        >
          {pushEnabled ? (
            <>
              <Bell className="h-4 w-4" />
              <span>Notificações Ativas</span>
            </>
          ) : (
            <>
              <BellOff className="h-4 w-4" />
              <span>Ativar Push</span>
            </>
          )}
        </button>
      </div>

      {/* Header and Add Event button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-wine/10 pb-6 mb-8">
        <div>
          <h2 className="font-display text-2xl font-black tracking-tight text-slate-800">
            Próximos Eventos
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Fique por dentro das datas, locais e participe das nossas programações.
          </p>
        </div>
        {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
          <button
            id="btn-add-event"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center space-x-2 rounded-2xl bg-wine px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-wine-light hover:bg-wine-hover transition-all hover:scale-102 active:scale-98"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Criar Evento</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 mb-6">
        <button
          id="event-filter-all"
          onClick={() => setFilter('all')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition-all duration-200 ${
            filter === 'all'
              ? 'bg-wine text-white shadow-md shadow-wine-light'
              : 'bg-white border border-wine/10 text-slate-500 hover:bg-wine-light/10 hover:text-wine'
          }`}
        >
          Todos os Eventos
        </button>
        <button
          id="event-filter-important"
          onClick={() => setFilter('important')}
          className={`flex items-center space-x-1.5 rounded-2xl px-5 py-2.5 text-xs font-bold transition-all duration-200 ${
            filter === 'important'
              ? 'bg-wine text-white shadow-md shadow-wine-light'
              : 'bg-white border border-wine/10 text-slate-500 hover:bg-wine-light/10 hover:text-wine'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>Avisos Importantes</span>
        </button>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[2.5rem] border border-dashed border-wine/20 bg-white py-16 text-center">
          <Calendar className="h-10 w-10 text-slate-300" />
          <h3 className="mt-4 font-display font-bold text-slate-700">Nenhum evento agendado</h3>
          <p className="mt-1 max-w-xs text-xs text-slate-400 font-medium">
            Não temos eventos que atendam a este filtro no momento. Volte em breve!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredEvents.map((ev) => {
            const isAttending = ev.attendees?.includes(currentUser.id);
            const attendeesCount = ev.attendees?.length || 0;
            return (
              <div
                key={ev.id}
                id={`event-card-${ev.id}`}
                className={`overflow-hidden rounded-[2.5rem] border bg-white p-4 sm:p-5 shadow-sm transition-all duration-300 hover:shadow-md flex flex-col md:flex-row gap-6 ${
                  ev.isImportant ? 'border-wine/30 ring-1 ring-wine/10' : 'border-wine/10'
                }`}
              >
                {/* Left side: Image or Event Big Calendar Badge */}
                {ev.imageUrl ? (
                  <div className="w-full md:w-52 shrink-0 h-44 rounded-[2rem] overflow-hidden bg-slate-50 relative">
                    <img
                      src={ev.imageUrl}
                      alt={ev.title}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {ev.isImportant && (
                      <span className="absolute top-3 left-3 bg-wine text-white font-extrabold text-[9px] uppercase tracking-widest px-2.5 py-1.5 rounded-lg shadow-sm">
                        Importante
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="w-full md:w-52 shrink-0 h-44 rounded-[2rem] bg-gradient-to-br from-wine-light/10 to-gold-light/20 flex flex-col items-center justify-center relative border border-wine/10">
                    <Calendar className="h-12 w-12 text-wine mb-1" />
                    <span className="text-xs font-black text-wine">
                      {ev.date.split('-')[2]} / {ev.date.split('-')[1]}
                    </span>
                    {ev.isImportant && (
                      <span className="absolute top-3 left-3 bg-wine text-white font-extrabold text-[9px] uppercase tracking-widest px-2.5 py-1.5 rounded-lg shadow-sm">
                        Importante
                      </span>
                    )}
                  </div>
                )}

                {/* Right side: Information */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    {/* Event details row */}
                    <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-500 mb-3 justify-between items-center w-full">
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-1.5 text-wine">
                          <Calendar className="h-3.5 w-3.5" />
                          <span className="capitalize">{formatDate(ev.date)}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>{ev.time}h</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          <span>{ev.location}</span>
                        </div>
                      </div>

                      {/* Delete Event Button if authorized */}
                      {currentUser.role === 'Administrador' && (
                        <button
                          onClick={() => setEventToDelete(ev.id)}
                          className="p-1 rounded-lg border border-red-100 bg-white hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors"
                          title="Excluir evento"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-black text-slate-800 leading-snug">
                      {ev.title}
                    </h3>
                    
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-500 font-medium">
                      {ev.description}
                    </p>
                  </div>

                  {/* Action/Attendees footer */}
                  <div className="mt-6 pt-4 border-t border-amber-50 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    
                    {/* Attendees avatars preview */}
                    <div className="flex items-center space-x-3">
                      {attendeesCount > 0 ? (
                        <div className="flex -space-x-2 overflow-hidden">
                          {ev.attendees.slice(0, 4).map((attId) => (
                            <img
                              key={attId}
                              className="inline-block h-6.5 w-6.5 rounded-full object-cover ring-2 ring-white"
                              src={getMemberPhotoById(attId)}
                              alt={getMemberNameById(attId)}
                              title={getMemberNameById(attId)}
                              referrerPolicy="no-referrer"
                            />
                          ))}
                          {attendeesCount > 4 && (
                            <span className="flex h-6.5 w-6.5 items-center justify-center rounded-full bg-slate-100 text-[9px] font-black text-slate-500 ring-2 ring-white">
                              +{attendeesCount - 4}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                          <Users className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <span className="text-[11px] font-bold text-slate-400">
                        {attendeesCount === 0 
                          ? 'Nenhum confirmado ainda' 
                          : `${attendeesCount} ${attendeesCount === 1 ? 'confirmado' : 'confirmados'}`}
                      </span>
                    </div>

                    {/* RSVP action button */}
                    <button
                      id={`rsvp-event-${ev.id}`}
                      onClick={() => toggleEventAttendance(ev.id, currentUser.id)}
                      className={`flex items-center justify-center space-x-1.5 rounded-xl px-5 py-2.5 text-xs font-black transition-all shadow-sm duration-200 ${
                        isAttending
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          : 'bg-wine text-white hover:bg-wine-hover shadow-md shadow-wine-light'
                      }`}
                    >
                      {isAttending ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Presença Confirmada</span>
                        </>
                      ) : (
                        <span>Confirmar Presença</span>
                      )}
                    </button>

                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-[2.5rem] bg-white p-8 shadow-2xl border border-wine/10 my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-wine/10 pb-4">
              <h3 className="font-display font-black text-slate-800 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-wine" />
                <span>Cadastrar Novo Evento</span>
              </h3>
              <button
                id="close-add-event"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Nome do Evento</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Luau de Jovens, Vigília, Ação de Graças..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                  id="event-form-title"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Data</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                    id="event-form-date"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Horário</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                    id="event-form-time"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Localização</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Templo Principal, Chácara Recanto, Zoom..."
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 p-3 text-sm outline-none focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                  id="event-form-loc"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Banner do Evento</label>
                <div className="flex items-center space-x-2.5">
                  {newImageUrl ? (
                    <div className="relative h-11 w-11 rounded-lg overflow-hidden shrink-0 border border-wine/10">
                      <img src={newImageUrl} alt="Preview" className="h-full w-full object-cover" />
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
                      onChange={handleEventImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center bg-wine-light/5 border border-wine/10 rounded-2xl p-4">
                <input
                  type="checkbox"
                  id="event-form-important"
                  checked={newIsImportant}
                  onChange={(e) => setNewIsImportant(e.target.checked)}
                  className="h-4.5 w-4.5 rounded border-wine/20 text-wine focus:ring-wine"
                />
                <label htmlFor="event-form-important" className="ml-2.5 text-xs font-black text-slate-700 uppercase tracking-wider cursor-pointer">
                  Marcar como aviso importante (Dispara Notificação Push!)
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-wine/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="submit-event"
                  className="rounded-xl bg-wine hover:bg-wine-hover px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-wine-light hover:opacity-95 disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : 'Criar Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {eventToDelete && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[2.5rem] bg-white p-6 shadow-2xl border border-red-100 my-auto animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4 animate-pulse">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="font-display font-black text-slate-800 text-lg leading-tight">Excluir Evento?</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Você tem certeza de que deseja excluir este evento? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={() => setEventToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  try {
                    await deleteEvent(eventToDelete);
                  } catch (err) {
                    console.error("Erro ao excluir evento:", err);
                  } finally {
                    setEventToDelete(null);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 shadow-md shadow-red-200"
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
