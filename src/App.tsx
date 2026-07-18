import React, { useState, useEffect } from 'react';
import { 
  seedDatabaseIfEmpty,
  syncMembers,
  syncPosts,
  syncGallery,
  syncEvents,
  syncNotifications,
  syncGroups,
  createPost,
  createPhoto,
  createEvent,
  createNotification,
  createGroup
} from './lib/dbService';
import { Member, Post, Photo, Event, Notification, Group } from './types';
import Navbar from './components/Navbar';
import FeedForYou from './components/FeedForYou';
import Groups from './components/Groups';
import Events from './components/Events';
import Profiles from './components/Profiles';
import NotificationCenter from './components/NotificationCenter';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'landing' | 'login' | 'app'>('landing');
  const [currentTab, setCurrentTab] = useState<string>('feed');
  const [loginInitialRegister, setLoginInitialRegister] = useState(false);
  const [loginInitialEmail, setLoginInitialEmail] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [gallery, setGallery] = useState<Photo[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  
  // Active member simulation details
  const [currentUser, setCurrentUser] = useState<Member>({
    id: "m_mateus",
    name: "Mateus Silva",
    email: "mateus.silva@igreja.org",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "Líder",
    bio: "Apaixonado por Jesus, café e por ver nossa juventude crescendo no amor de Deus.",
    instagram: "@mateus_silva_fe",
    joinedAt: "2023-01-15T14:30:00Z"
  });

  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isNotifCenterOpen, setIsNotifCenterOpen] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [contactsPermission, setContactsPermission] = useState(false);
  const [filesPermission, setFilesPermission] = useState(false);
  const [dbSeeded, setDbSeeded] = useState(false);

  // 1. Initial mounting database seed & real-time listeners initialization
  useEffect(() => {
    const initializeDbAndListeners = async () => {
      // Seed Firebase Firestore with beautiful default data if it's completely empty
      await seedDatabaseIfEmpty();
      setDbSeeded(true);
    };

    initializeDbAndListeners();
  }, []);

  useEffect(() => {
    if (!dbSeeded) return;

    // Real-time synchronization subscriptions
    const unsubMembers = syncMembers((loadedMembers) => {
      setMembers(loadedMembers);
      
      // Update our current user reference if it's edited inside the profiles page
      const foundCurrent = loadedMembers.find(m => m.id === currentUser.id);
      if (foundCurrent) {
        setCurrentUser(foundCurrent);
      } else if (loadedMembers.length > 0 && currentUser.id === "m_mateus" && !loadedMembers.some(m => m.id === "m_mateus")) {
        // Fallback to first loaded member if Mateus doesn't exist anymore
        setCurrentUser(loadedMembers[0]);
      }
    });

    const unsubPosts = syncPosts((loadedPosts) => {
      setPosts(loadedPosts);
    });

    const unsubGallery = syncGallery((loadedPhotos) => {
      setGallery(loadedPhotos);
    });

    const unsubEvents = syncEvents((loadedEvents) => {
      setEvents(loadedEvents);
    });

    const unsubNotifs = syncNotifications((loadedNotifs) => {
      setNotifications(loadedNotifs);
    });

    const unsubGroups = syncGroups((loadedGroups) => {
      setGroups(loadedGroups);
    });

    return () => {
      unsubMembers();
      unsubPosts();
      unsubGallery();
      unsubEvents();
      unsubNotifs();
      unsubGroups();
    };
  }, [dbSeeded, currentUser.id]);

  // 2. Post Creation Handler
  const handleCreatePost = async (
    title: string,
    content: string,
    category: Post['category'],
    imageUrl?: string,
    videoUrl?: string,
    externalLink?: string
  ) => {
    const postId = `post_${Date.now()}`;
    const newPost: Post = {
      id: postId,
      title,
      content,
      category,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorPhoto: currentUser.photoUrl,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: [],
      viewsCount: 0,
      isPinned: false
    };

    if (imageUrl) {
      newPost.imageUrl = imageUrl;
    }
    if (videoUrl) {
      newPost.videoUrl = videoUrl;
    }
    if (externalLink) {
      newPost.externalLink = externalLink;
    }

    // Non-blocking asynchronous Firestore writes to ensure instant UI response
    const notification: Notification = {
      id: `not_post_${postId}_${Date.now()}`,
      title: "📝 Nova Postagem!",
      body: `"${currentUser.name}" publicou: "${title}" na categoria ${category}.`,
      type: 'post',
      targetId: postId,
      createdAt: new Date().toISOString(),
      isReadBy: [currentUser.id]
    };

    createPost(newPost)
      .then(() => createNotification(notification))
      .catch((err) => console.error("Erro ao publicar:", err));
  };

  // 3. Photo Creation Handler
  const handleCreatePhoto = async (imageUrl: string, description: string) => {
    const photoId = `photo_${Date.now()}`;
    const newPhoto: Photo = {
      id: photoId,
      imageUrl,
      description,
      authorId: currentUser.id,
      authorName: currentUser.name,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: []
    };

    try {
      await createPhoto(newPhoto);
    } catch (err) {
      console.error("Erro ao publicar foto:", err);
    }
  };

  // 4. Event Creation Handler
  const handleCreateEvent = async (
    title: string,
    description: string,
    date: string,
    time: string,
    location: string,
    imageUrl?: string,
    isImportant: boolean = false
  ) => {
    const eventId = `event_${Date.now()}`;
    const newEvent: Event = {
      id: eventId,
      title,
      description,
      date,
      time,
      location,
      isImportant,
      attendees: [currentUser.id], // Creator attends by default
      createdAt: new Date().toISOString(),
      authorId: currentUser.id
    };

    if (imageUrl) {
      newEvent.imageUrl = imageUrl;
    }

    try {
      await createEvent(newEvent);
    } catch (err) {
      console.error("Erro ao cadastrar evento:", err);
    }
  };

  // 5. Group Creation Handler
  const handleCreateGroup = async (
    name: string,
    description: string,
    category: string,
    imageUrl?: string,
    rules?: string,
    whatsappUrl?: string
  ) => {
    const groupId = `group_${Date.now()}`;
    const newGroup: Group = {
      id: groupId,
      name,
      description,
      category,
      imageUrl,
      rules,
      whatsappUrl,
      members: [currentUser.id], // Creator joins by default
      createdAt: new Date().toISOString()
    };

    try {
      await createGroup(newGroup);
    } catch (err) {
      console.error("Erro ao cadastrar grupo:", err);
    }
  };

  // Count unread notifications
  const unreadNotificationsCount = notifications.filter(
    (n) => !n.isReadBy?.includes(currentUser.id)
  ).length;

  if (currentScreen === 'landing') {
    return (
      <LandingPage 
        onEnterApp={() => {
          setLoginInitialRegister(true);
          setCurrentScreen('login');
        }}
        onGoToLogin={() => {
          setLoginInitialRegister(false);
          setCurrentScreen('login');
        }}
        onGoToRegister={() => {
          setLoginInitialRegister(true);
          setCurrentScreen('login');
        }}
        posts={posts}
      />
    );
  }

  if (currentScreen === 'login') {
    return (
      <LoginPage
        allMembers={members.length > 0 ? members : [currentUser]}
        onLoginSuccess={(member) => {
          setCurrentUser(member);
          setCurrentScreen('app');
        }}
        onBackToLanding={() => {
          setCurrentScreen('landing');
        }}
        initialRegisterMode={loginInitialRegister}
        initialEmail={loginInitialEmail}
      />
    );
  }

  return (
    <div className="min-h-screen bg-amber-50 font-sans flex flex-col">
      {/* Navbar Conductor */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // Auto-reset single member view when clicking main tabs
          setSelectedMemberId(null);
        }}
        currentUser={currentUser}
        allMembers={members.length > 0 ? members : [currentUser]}
        setCurrentUser={setCurrentUser}
        unreadNotificationsCount={unreadNotificationsCount}
        setIsNotifCenterOpen={setIsNotifCenterOpen}
        onLogout={() => {
          setCurrentScreen('landing');
          setLoginInitialEmail('');
          setLoginInitialRegister(false);
        }}
        setSelectedMemberId={setSelectedMemberId}
        onRedirectToRegister={(email) => {
          setLoginInitialEmail(email);
          setLoginInitialRegister(true);
          setCurrentScreen('login');
        }}
        pushEnabled={pushEnabled}
        setPushEnabled={setPushEnabled}
        contactsPermission={contactsPermission}
        setContactsPermission={setContactsPermission}
        filesPermission={filesPermission}
        setFilesPermission={setFilesPermission}
      />

      {/* Main Container */}
      <main className="flex-1 pb-16">
        {currentTab === 'feed' && (
          <FeedForYou
            posts={posts}
            currentUser={currentUser}
            allMembers={members}
            isForYouOnly={false}
            onCreatePost={handleCreatePost}
            setSelectedMemberId={setSelectedMemberId}
            setCurrentTab={setCurrentTab}
          />
        )}

        {currentTab === 'groups' && (
          <Groups
            groups={groups}
            currentUser={currentUser}
            allMembers={members.length > 0 ? members : [currentUser]}
            onSelectMember={setSelectedMemberId}
            setCurrentTab={setCurrentTab}
            onCreateGroup={handleCreateGroup}
          />
        )}

        {currentTab === 'events' && (
          <Events
            events={events}
            currentUser={currentUser}
            allMembers={members}
            onCreateEvent={handleCreateEvent}
            pushEnabled={pushEnabled}
            setPushEnabled={setPushEnabled}
          />
        )}

        {currentTab === 'members' && (
          <Profiles
            members={members.length > 0 ? members : [currentUser]}
            currentUser={currentUser}
            posts={posts}
            photos={gallery}
            selectedMemberId={selectedMemberId}
            setSelectedMemberId={setSelectedMemberId}
          />
        )}
      </main>

      {/* Notification sliding drawer & popups */}
      <NotificationCenter
        notifications={notifications}
        currentUser={currentUser}
        isOpen={isNotifCenterOpen}
        setIsOpen={setIsNotifCenterOpen}
        setCurrentTab={setCurrentTab}
        setSelectedMemberId={setSelectedMemberId}
      />

      {/* Persistent global visual footer conforming to ecclesiastical style */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold text-slate-300">⛪ Jovens da Piedade — Paróquia da Piedade</p>
          <p className="text-slate-500">"Sendo um corpo unido pela fé, servindo à nossa comunidade com alegria."</p>
          <div className="h-px bg-slate-800 w-24 mx-auto my-3" />
          <p className="text-[10px] text-slate-600">Sincronizado em tempo real via Firebase Cloud Firestore</p>
        </div>
      </footer>
    </div>
  );
}
