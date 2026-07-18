import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  getDocs, 
  onSnapshot, 
  updateDoc, 
  deleteDoc,
  arrayUnion, 
  arrayRemove, 
  query, 
  orderBy,
  runTransaction
} from 'firebase/firestore';
import { db } from '../firebase';
import { Member, Post, Comment, Photo, Event, Notification, Group, GroupMessage, Aula, AttendanceRecord, Pedido, Denuncia, ContatoMessage } from '../types';
import { 
  INITIAL_MEMBERS, 
  INITIAL_POSTS, 
  INITIAL_COMMENTS, 
  INITIAL_PHOTOS, 
  INITIAL_EVENTS, 
  INITIAL_NOTIFICATIONS 
} from '../data/mockData';

// Seed database with mock data if it's empty
export async function seedDatabaseIfEmpty() {
  try {
    const seedDocRef = doc(db, 'metadata', 'seeding');
    const seedDoc = await getDoc(seedDocRef);
    if (!seedDoc.exists()) {
      console.log("Banco de dados vazio! Semeando dados iniciais...");
      
      // Seed members
      for (const m of INITIAL_MEMBERS) {
        await setDoc(doc(db, 'members', m.id), m);
      }
      
      // Seed posts
      for (const p of INITIAL_POSTS) {
        await setDoc(doc(db, 'posts', p.id), p);
      }
      
      // Seed comments
      for (const c of INITIAL_COMMENTS) {
        await setDoc(doc(db, `posts/${c.postId}/comments`, c.id), c);
      }
      
      // Seed gallery
      for (const ph of INITIAL_PHOTOS) {
        await setDoc(doc(db, 'gallery', ph.id), ph);
      }
      
      // Seed events
      for (const ev of INITIAL_EVENTS) {
        await setDoc(doc(db, 'events', ev.id), ev);
      }
      
      // Seed notifications
      for (const n of INITIAL_NOTIFICATIONS) {
        await setDoc(doc(db, 'notifications', n.id), n);
      }

      // Seed default groups
      const defaultGroups: Group[] = [
        {
          id: 'g_musica',
          name: 'Aulas de Música 🎵',
          description: 'Aprenda violão, teclado, bateria, baixo e canto de graça! Nossos músicos ensinam e partilham suas técnicas para servir melhor a Deus.',
          category: 'Música',
          members: ['m_mateus', 'm_beatriz', 'm_lucas'],
          createdAt: new Date('2026-07-01T10:00:00Z').toISOString()
        },
        {
          id: 'g_louvor',
          name: 'Ministério de Louvor 🎤',
          description: 'O grupo oficial que conduz a adoração nos cultos e eventos. Espaço para ensaios, partilha de cifras, orações e novos repertórios.',
          category: 'Adoração',
          members: ['m_mateus', 'm_beatriz'],
          createdAt: new Date('2026-07-02T10:00:00Z').toISOString()
        },
        {
          id: 'g_teatro',
          name: 'Teatro Jovens da Piedade 🎭',
          description: 'Expressão da nossa fé através da arte dramática. Criação de esquetes para os cultos de sábado, peças especiais de Páscoa e Natal.',
          category: 'Teatro',
          members: ['m_julia'],
          createdAt: new Date('2026-07-03T10:00:00Z').toISOString()
        },
        {
          id: 'g_social',
          name: 'Ação Social & Missões 🤝',
          description: 'Arrecadação e distribuição de alimentos, visitas a asilos e hospitais, além de atividades de evangelização e apoio comunitário.',
          category: 'Serviço',
          members: ['m_mateus', 'm_julia', 'm_lucas'],
          createdAt: new Date('2026-07-04T10:00:00Z').toISOString()
        }
      ];
      
      for (const g of defaultGroups) {
        await setDoc(doc(db, 'groups', g.id), g);
      }
      
      // Mark as seeded
      await setDoc(seedDocRef, { seeded: true });
      console.log("Semeadura concluída com sucesso!");
    } else {
      console.log("Banco de dados já contém dados ou já foi semeado. Pulando semeadura.");
    }
  } catch (error) {
    console.error("Erro ao semear o banco de dados:", error);
  }
}

// REAL-TIME SYNC HELPERS

export function syncMembers(callback: (members: Member[]) => void) {
  const q = query(collection(db, 'members'));
  return onSnapshot(q, (snapshot) => {
    const members: Member[] = [];
    snapshot.forEach((doc) => {
      members.push(doc.data() as Member);
    });
    callback(members);
  }, (error) => {
    console.error("Erro ao sincronizar membros:", error);
  });
}

export function syncPosts(callback: (posts: Post[]) => void) {
  const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const posts: Post[] = [];
    snapshot.forEach((doc) => {
      posts.push(doc.data() as Post);
    });
    callback(posts);
  }, (error) => {
    console.error("Erro ao sincronizar posts:", error);
  });
}

export function syncComments(postId: string, callback: (comments: Comment[]) => void) {
  const q = query(collection(db, `posts/${postId}/comments`), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const comments: Comment[] = [];
    snapshot.forEach((doc) => {
      comments.push(doc.data() as Comment);
    });
    callback(comments);
  }, (error) => {
    console.error(`Erro ao sincronizar comentários do post ${postId}:`, error);
  });
}

export function syncGallery(callback: (photos: Photo[]) => void) {
  const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const photos: Photo[] = [];
    snapshot.forEach((doc) => {
      photos.push(doc.data() as Photo);
    });
    callback(photos);
  }, (error) => {
    console.error("Erro ao sincronizar galeria:", error);
  });
}

export function syncEvents(callback: (events: Event[]) => void) {
  const q = query(collection(db, 'events'), orderBy('date', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const events: Event[] = [];
    snapshot.forEach((doc) => {
      events.push(doc.data() as Event);
    });
    callback(events);
  }, (error) => {
    console.error("Erro ao sincronizar eventos:", error);
  });
}

export function syncNotifications(callback: (notifications: Notification[]) => void) {
  const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const notifications: Notification[] = [];
    snapshot.forEach((doc) => {
      notifications.push(doc.data() as Notification);
    });
    callback(notifications);
  }, (error) => {
    console.error("Erro ao sincronizar notificações:", error);
  });
}

// WRITE HELPERS

export async function createPost(post: Post) {
  await setDoc(doc(db, 'posts', post.id), post);
}

// NOTE: toggleLikePost below handles transactions and is fully type-safe.


// A transaction safe liking system for post
export async function toggleLikePost(postId: string, userId: string) {
  const postRef = doc(db, 'posts', postId);
  try {
    await runTransaction(db, async (transaction) => {
      const postDoc = await transaction.get(postRef);
      if (!postDoc.exists()) throw new Error("Post não existe!");
      
      const data = postDoc.data() as Post;
      const likedBy = data.likedBy || [];
      const hasLiked = likedBy.includes(userId);
      
      let newLikedBy = [...likedBy];
      if (hasLiked) {
        newLikedBy = newLikedBy.filter(id => id !== userId);
      } else {
        newLikedBy.push(userId);
      }
      
      transaction.update(postRef, {
        likedBy: newLikedBy,
        likes: newLikedBy.length
      });
    });
  } catch (error) {
    console.error("Erro ao dar like no post:", error);
  }
}

// View increment helper
export async function incrementPostViews(postId: string) {
  const postRef = doc(db, 'posts', postId);
  try {
    await runTransaction(db, async (transaction) => {
      const postDoc = await transaction.get(postRef);
      if (postDoc.exists()) {
        const data = postDoc.data() as Post;
        transaction.update(postRef, {
          viewsCount: (data.viewsCount || 0) + 1
        });
      }
    });
  } catch (error) {
    console.error("Erro ao incrementar views:", error);
  }
}

export async function createComment(postId: string, comment: Comment) {
  await setDoc(doc(db, `posts/${postId}/comments`, comment.id), comment);
}

export async function createPhoto(photo: Photo) {
  await setDoc(doc(db, 'gallery', photo.id), photo);
}

export async function toggleLikePhoto(photoId: string, userId: string) {
  const photoRef = doc(db, 'gallery', photoId);
  try {
    await runTransaction(db, async (transaction) => {
      const photoDoc = await transaction.get(photoRef);
      if (!photoDoc.exists()) throw new Error("Foto não existe!");
      
      const data = photoDoc.data() as Photo;
      const likedBy = data.likedBy || [];
      const hasLiked = likedBy.includes(userId);
      
      let newLikedBy = [...likedBy];
      if (hasLiked) {
        newLikedBy = newLikedBy.filter(id => id !== userId);
      } else {
        newLikedBy.push(userId);
      }
      
      transaction.update(photoRef, {
        likedBy: newLikedBy,
        likes: newLikedBy.length
      });
    });
  } catch (error) {
    console.error("Erro ao dar like na foto:", error);
  }
}

export async function createEvent(event: Event) {
  await setDoc(doc(db, 'events', event.id), event);
  
  // Envia notificação automática
  if (event.isImportant) {
    const notification: Notification = {
      id: `not_ev_${event.id}_${Date.now()}`,
      title: "🔥 Evento Importante Marcado!",
      body: `"${event.title}" no dia ${formatDate(event.date)} às ${event.time}. Não perca!`,
      type: 'event',
      targetId: event.id,
      createdAt: new Date().toISOString(),
      isReadBy: []
    };
    await createNotification(notification);
  }
}

function formatDate(dateStr: string) {
  try {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export async function toggleEventAttendance(eventId: string, userId: string) {
  const eventRef = doc(db, 'events', eventId);
  try {
    await runTransaction(db, async (transaction) => {
      const eventDoc = await transaction.get(eventRef);
      if (!eventDoc.exists()) throw new Error("Evento não existe!");
      
      const data = eventDoc.data() as Event;
      const attendees = data.attendees || [];
      const isAttending = attendees.includes(userId);
      
      let newAttendees = [...attendees];
      if (isAttending) {
        newAttendees = newAttendees.filter(id => id !== userId);
      } else {
        newAttendees.push(userId);
      }
      
      transaction.update(eventRef, {
        attendees: newAttendees
      });
    });
  } catch (error) {
    console.error("Erro ao alterar presença no evento:", error);
  }
}

export async function updateMemberProfile(member: Member) {
  await setDoc(doc(db, 'members', member.id), member);
}

export async function deleteMember(memberId: string, email?: string) {
  console.log(`[dbService] Tentando deletar membro com ID: ${memberId}, email: ${email}`);
  try {
    const memberRef = doc(db, 'members', memberId);
    const memberSnap = await getDoc(memberRef);
    if (!memberSnap.exists()) {
      console.warn(`[dbService] Aviso: Membro com ID ${memberId} não foi encontrado.`);
    }
    await deleteDoc(memberRef);
    console.log(`[dbService] Sucesso: Membro com ID ${memberId} excluído.`);

    if (email) {
      const emailKey = email.trim().toLowerCase();
      console.log(`[dbService] Tentando deletar credenciais para o email: ${emailKey}`);
      const credRef = doc(db, 'credentials', emailKey);
      await deleteDoc(credRef);
      console.log(`[dbService] Sucesso: Credenciais para o email ${emailKey} excluídas.`);
    }
  } catch (error) {
    console.error(`[dbService] Erro ao excluir membro ${memberId}:`, error);
    throw error;
  }
}

export async function getCredential(email: string) {
  const emailKey = email.trim().toLowerCase();
  const credRef = doc(db, 'credentials', emailKey);
  const credSnap = await getDoc(credRef);
  if (credSnap.exists()) {
    return credSnap.data() as { password?: string; memberId?: string };
  }
  return null;
}

export async function saveCredential(email: string, passwordHashOrPlain: string, memberId: string) {
  const emailKey = email.trim().toLowerCase();
  await setDoc(doc(db, 'credentials', emailKey), {
    password: passwordHashOrPlain,
    memberId
  });
}

export async function createNotification(notification: Notification) {
  await setDoc(doc(db, 'notifications', notification.id), notification);
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  const notificationRef = doc(db, 'notifications', notificationId);
  try {
    await runTransaction(db, async (transaction) => {
      const notDoc = await transaction.get(notificationRef);
      if (notDoc.exists()) {
        const data = notDoc.data() as Notification;
        const isReadBy = data.isReadBy || [];
        if (!isReadBy.includes(userId)) {
          transaction.update(notificationRef, {
            isReadBy: [...isReadBy, userId]
          });
        }
      }
    });
  } catch (error) {
    console.error("Erro ao marcar notificação como lida:", error);
  }
}

export async function updatePost(post: Post) {
  await setDoc(doc(db, 'posts', post.id), post);
}

export async function createGroup(group: Group) {
  await setDoc(doc(db, 'groups', group.id), group);
}

export async function updateGroup(group: Group) {
  await setDoc(doc(db, 'groups', group.id), group);
}

export async function deletePost(postId: string) {
  await deleteDoc(doc(db, 'posts', postId));
}

export async function deleteEvent(eventId: string) {
  await deleteDoc(doc(db, 'events', eventId));
}

export function syncGroups(callback: (groups: Group[]) => void) {
  const q = query(collection(db, 'groups'), orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snapshot) => {
    const groups: Group[] = [];
    snapshot.forEach((doc) => {
      groups.push(doc.data() as Group);
    });
    callback(groups);
  }, (error) => {
    console.error("Erro ao sincronizar grupos:", error);
  });
}

export async function deleteGroup(groupId: string) {
  console.log(`[dbService] Tentando deletar grupo com ID: ${groupId}`);
  try {
    const groupRef = doc(db, 'groups', groupId);
    const groupSnap = await getDoc(groupRef);
    if (!groupSnap.exists()) {
      console.warn(`[dbService] Aviso: Grupo com ID ${groupId} não foi encontrado no Firestore.`);
    } else {
      console.log(`[dbService] Grupo encontrado. Dados atuais:`, groupSnap.data());
    }
    await deleteDoc(groupRef);
    console.log(`[dbService] Sucesso: Grupo com ID ${groupId} excluído do Firestore.`);
  } catch (error) {
    console.error(`[dbService] Erro ao excluir grupo ${groupId}:`, error);
    throw error;
  }
}

export async function togglePinPost(postId: string, isPinned: boolean) {
  const postRef = doc(db, 'posts', postId);
  await updateDoc(postRef, { 
    isPinned,
    pinnedAt: isPinned ? new Date().toISOString() : null
  });
}

export async function toggleGroupMembership(groupId: string, userId: string) {
  const groupRef = doc(db, 'groups', groupId);
  try {
    await runTransaction(db, async (transaction) => {
      const groupDoc = await transaction.get(groupRef);
      if (!groupDoc.exists()) throw new Error("Grupo não existe!");
      
      const data = groupDoc.data() as Group;
      const members = data.members || [];
      const isMember = members.includes(userId);
      
      let newMembers = [...members];
      if (isMember) {
        newMembers = newMembers.filter(id => id !== userId);
      } else {
        newMembers.push(userId);
      }
      
      transaction.update(groupRef, {
        members: newMembers
      });
    });
  } catch (error) {
    console.error("Erro ao alterar participação no grupo:", error);
  }
}

export function syncGroupMessages(groupId: string, callback: (msgs: GroupMessage[]) => void) {
  const q = query(collection(db, `groups/${groupId}/messages`), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const msgs: GroupMessage[] = [];
    snapshot.forEach((doc) => {
      msgs.push(doc.data() as GroupMessage);
    });
    callback(msgs);
  }, (error) => {
    console.error(`Erro ao sincronizar chat do grupo ${groupId}:`, error);
  });
}

export async function sendGroupMessage(groupId: string, msg: GroupMessage) {
  await setDoc(doc(db, `groups/${groupId}/messages`, msg.id), msg);
}

// -------------------------------------------------------------
// AULA / ORGANIZAÇÃO & CONTATO/CHAT SERVICES
// -------------------------------------------------------------

export function syncAulas(callback: (aulas: Aula[]) => void) {
  const q = query(collection(db, 'aulas'));
  return onSnapshot(q, (snapshot) => {
    const list: Aula[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as Aula);
    });
    callback(list);
  }, (error) => {
    console.error("Erro ao sincronizar aulas:", error);
  });
}

export async function saveAula(aula: Aula) {
  await setDoc(doc(db, 'aulas', aula.id), aula);
}

export async function deleteAula(aulaId: string) {
  await deleteDoc(doc(db, 'aulas', aulaId));
}

export function syncAttendance(callback: (records: AttendanceRecord[]) => void) {
  const q = query(collection(db, 'attendance'));
  return onSnapshot(q, (snapshot) => {
    const list: AttendanceRecord[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as AttendanceRecord);
    });
    callback(list);
  }, (error) => {
    console.error("Erro ao sincronizar chamadas:", error);
  });
}

export async function saveAttendance(record: AttendanceRecord) {
  await setDoc(doc(db, 'attendance', record.id), record);
}

export function syncPedidos(callback: (pedidos: Pedido[]) => void) {
  const q = query(collection(db, 'pedidos'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const list: Pedido[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as Pedido);
    });
    callback(list);
  }, (error) => {
    console.error("Erro ao sincronizar pedidos:", error);
  });
}

export async function savePedido(pedido: Pedido) {
  await setDoc(doc(db, 'pedidos', pedido.id), pedido);
}

export async function deletePedido(pedidoId: string) {
  await deleteDoc(doc(db, 'pedidos', pedidoId));
}

export function syncDenuncias(callback: (denuncias: Denuncia[]) => void) {
  const q = query(collection(db, 'denuncias'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const list: Denuncia[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as Denuncia);
    });
    callback(list);
  }, (error) => {
    console.error("Erro ao sincronizar denúncias:", error);
  });
}

export async function saveDenuncia(denuncia: Denuncia) {
  await setDoc(doc(db, 'denuncias', denuncia.id), denuncia);
}

export async function deleteDenuncia(denunciaId: string) {
  await deleteDoc(doc(db, 'denuncias', denunciaId));
}

export function syncContatoMessages(callback: (msgs: ContatoMessage[]) => void) {
  const q = query(collection(db, 'contato_messages'), orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const list: ContatoMessage[] = [];
    snapshot.forEach((doc) => {
      list.push(doc.data() as ContatoMessage);
    });
    callback(list);
  }, (error) => {
    console.error("Erro ao sincronizar chat de contatos:", error);
  });
}

export async function sendContatoMessage(msg: ContatoMessage) {
  await setDoc(doc(db, 'contato_messages', msg.id), msg);
}

export async function toggleFollowMember(currentUserId: string, targetMemberId: string) {
  if (currentUserId === targetMemberId) return;
  const currentUserRef = doc(db, 'members', currentUserId);
  const targetUserRef = doc(db, 'members', targetMemberId);

  try {
    await runTransaction(db, async (transaction) => {
      const currentSnap = await transaction.get(currentUserRef);
      const targetSnap = await transaction.get(targetUserRef);

      if (!currentSnap.exists() || !targetSnap.exists()) {
        throw new Error("Membros não encontrados");
      }

      const currentUserData = currentSnap.data() as Member;
      const targetUserData = targetSnap.data() as Member;

      const following = currentUserData.following || [];
      const followers = targetUserData.followers || [];

      const isFollowing = following.includes(targetMemberId);

      let newFollowing = [...following];
      let newFollowers = [...followers];

      if (isFollowing) {
        newFollowing = newFollowing.filter(id => id !== targetMemberId);
        newFollowers = newFollowers.filter(id => id !== currentUserId);
      } else {
        newFollowing.push(targetMemberId);
        newFollowers.push(currentUserId);

        // Create notification for target member
        const notifId = `not_follow_${currentUserId}_${targetMemberId}_${Date.now()}`;
        const notifRef = doc(db, 'notifications', notifId);
        const notification = {
          id: notifId,
          title: "👤 Novo seguidor!",
          body: `"${currentUserData.name}" começou a seguir você no espaço da juventude.`,
          type: 'follow' as const,
          targetId: currentUserId,
          createdAt: new Date().toISOString(),
          isReadBy: []
        };
        transaction.set(notifRef, notification);
      }

      transaction.update(currentUserRef, { following: newFollowing });
      transaction.update(targetUserRef, { followers: newFollowers });
    });
  } catch (err) {
    console.error("Erro ao seguir/desseguir membro:", err);
  }
}


