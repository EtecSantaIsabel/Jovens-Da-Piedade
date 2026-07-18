import React, { useEffect, useState } from 'react';
import { Bell, X, Check, Inbox, Calendar, MessageSquare, AlertTriangle } from 'lucide-react';
import { Member } from '../types';
import type { Notification } from '../types';
import { markNotificationAsRead } from '../lib/dbService';

interface NotificationCenterProps {
  notifications: Notification[];
  currentUser: Member;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  setCurrentTab: (tab: string) => void;
  setSelectedMemberId: (id: string | null) => void;
}

export default function NotificationCenter({
  notifications,
  currentUser,
  isOpen,
  setIsOpen,
  setCurrentTab,
  setSelectedMemberId
}: NotificationCenterProps) {
  const [activeAlert, setActiveAlert] = useState<Notification | null>(null);
  const [notifList, setNotifList] = useState<Notification[]>([]);

  // Request Notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(err => console.log('Permission request error:', err));
    }
  }, []);

  // Monitor notifications to trigger real-time fly-in banners for fresh alerts!
  useEffect(() => {
    if (notifications.length === 0) return;
    
    // Sort chronological ascending to check latest
    const sorted = [...notifications].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const newest = sorted[sorted.length - 1];

    // Trigger alert banner only if:
    // 1. Created in the last 15 seconds (freshly posted)
    // 2. Not read by the current user
    const ageInMs = Date.now() - new Date(newest.createdAt).getTime();
    const isRecent = ageInMs < 15000; // 15 seconds
    const hasBeenRead = newest.isReadBy?.includes(currentUser.id);

    if (isRecent && !hasBeenRead) {
      setActiveAlert(newest);

      // Trigger standard system push notification if permitted
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(newest.title, {
            body: newest.body,
            icon: '/assets/logo.png',
            tag: newest.id
          });
        } catch (e) {
          console.warn("Failed to trigger native notification object:", e);
        }
      }

      const timer = setTimeout(() => {
        setActiveAlert(null);
      }, 6000); // Hide banner after 6 seconds
      return () => clearTimeout(timer);
    }
  }, [notifications, currentUser.id]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id, currentUser.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    await handleMarkAsRead(notif.id);
    setIsOpen(false);
    setActiveAlert(null);

    if (notif.type === 'event') {
      setCurrentTab('events');
    } else {
      setCurrentTab('feed');
    }
  };

  const getNotifIcon = (type: Notification['type']) => {
    switch (type) {
      case 'event':
        return <Calendar className="h-4 w-4 text-orange-500" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-pink-600" />;
      default:
        return <Bell className="h-4 w-4 text-orange-500" />;
    }
  };

  return (
    <>
      {/* 1. REAL-TIME FLY-IN "PUSH" NOTIFICATION BANNER */}
      {activeAlert && (
        <div 
          id="push-alert-banner"
          className="fixed top-4 right-4 z-50 max-w-sm w-full bg-slate-950 border border-slate-800 text-white p-4 rounded-[2rem] shadow-2xl flex items-start space-x-3.5 cursor-pointer animate-in slide-in-from-top-4 duration-300 hover:bg-slate-900"
          onClick={() => handleNotificationClick(activeAlert)}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
            <Bell className="h-5 w-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black tracking-widest text-orange-400 uppercase">Notificação Push</p>
            <h4 className="font-display font-bold text-xs mt-1 text-white">{activeAlert.title}</h4>
            <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed line-clamp-2">{activeAlert.body}</p>
          </div>
          <button
            id="close-push-banner"
            onClick={(e) => {
              e.stopPropagation();
              setActiveAlert(null);
            }}
            className="rounded-full p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2. SLIDE-OVER HISTORY SIDE PANEL */}
      {isOpen && (
        <>
          {/* Overlay background */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 transition-opacity" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel Container */}
          <div 
            id="notification-panel"
            className="fixed inset-y-0 right-0 max-w-sm w-full bg-white shadow-2xl z-50 flex flex-col h-full border-l border-amber-100 animate-in slide-in-from-right duration-200"
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between p-6 border-b border-amber-100">
              <div className="flex items-center space-x-2">
                <Bell className="h-5 w-5 text-orange-500" />
                <h3 className="font-display font-black text-slate-800 text-sm">Notificações Recentes</h3>
              </div>
              <button
                id="close-notif-panel"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-1.5 hover:bg-orange-50 text-slate-400 hover:text-orange-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Panel List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                  <Inbox className="h-9 w-9 text-slate-300 mb-3" />
                  <p className="text-xs font-bold text-slate-700">Tudo em ordem!</p>
                  <p className="text-[10px] max-w-[200px] mt-1 text-slate-400 font-medium">Você não tem notificações ou comunicados pendentes.</p>
                </div>
              ) : (
                notifications.map((notif) => {
                  const isRead = notif.isReadBy?.includes(currentUser.id);
                  return (
                    <div
                      key={notif.id}
                      id={`notif-item-${notif.id}`}
                      onClick={() => handleNotificationClick(notif)}
                      className={`relative flex items-start space-x-3.5 p-4 rounded-2xl border transition-all cursor-pointer hover:bg-orange-50/30 ${
                        isRead 
                          ? 'bg-white border-amber-50' 
                          : 'bg-orange-50/50 border-orange-100/50 shadow-xs'
                      }`}
                    >
                      {/* Left Side Icon */}
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-amber-50 shadow-xs">
                        {getNotifIcon(notif.type)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-xs text-slate-800 truncate pr-2">{notif.title}</h4>
                          {!isRead && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500 animate-pulse" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">{notif.body}</p>
                        <span className="text-[9px] text-slate-400 mt-2 block font-bold">
                          {new Date(notif.createdAt).toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      {/* Hover action to mark as read manually */}
                      {!isRead && (
                        <button
                          id={`mark-read-${notif.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkAsRead(notif.id);
                          }}
                          className="absolute bottom-3 right-3 p-1 rounded-md bg-white border border-amber-100 text-slate-400 hover:text-emerald-600 transition-colors"
                          title="Marcar como lida"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
