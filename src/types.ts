export interface Member {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  role: 'Membro' | 'Líder' | 'Administrador';
  bio: string;
  instagram?: string;
  joinedAt: string;
  age?: number;
  followers?: string[]; // list of member IDs who follow this member
  following?: string[]; // list of member IDs followed by this member
}

export interface Post {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  externalLink?: string;
  isPinned?: boolean;
  pinnedAt?: string;
  category: 'Aviso' | 'Testemunho' | 'Estudo' | 'Geral';
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  createdAt: string;
  likes: number;
  likedBy: string[]; // List of member IDs
  viewsCount: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  createdAt: string;
}

export interface Photo {
  id: string;
  imageUrl: string;
  description: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  location: string;
  imageUrl?: string;
  isImportant: boolean;
  attendees: string[]; // List of member IDs
  createdAt: string;
  authorId?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'event' | 'post' | 'comment' | 'follow' | 'like';
  targetId: string;
  createdAt: string;
  isReadBy: string[]; // List of member IDs
}

export interface Group {
  id: string;
  name: string;
  description: string;
  imageUrl?: string;
  members: string[]; // List of member IDs who participated
  category: string;
  createdAt: string;
  whatsappUrl?: string;
  rules?: string;
  meetingDays?: string;
  activities?: string;
  links?: string;
  videos?: string;
  recados?: string;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  authorRole?: string;
  content: string;
  createdAt: string;
}

export interface Aula {
  id: string;
  title: string;
  instructorId: string;
  instructorName: string;
  time: string; // HH:MM
  weekday: string; // "Segunda", "Terça", etc.
  room?: string;
  notes?: string;
}

export interface AttendanceRecord {
  id: string; // e.g., "att_{aulaId}_{date}_{memberId}"
  aulaId: string;
  date: string; // YYYY-MM-DD
  memberId: string;
  memberName: string;
  status: 'Presente' | 'Faltou';
  updatedAt: string;
}

export interface Pedido {
  id: string;
  title: string;
  description: string;
  requesterName: string;
  status: 'Pendente' | 'Aprovado' | 'Recusado';
  createdAt: string;
}

export interface Denuncia {
  id: string;
  title: string;
  description: string;
  reporterName?: string; // Can be anonymous
  status: 'Pendente' | 'Resolvido';
  createdAt: string;
}

export interface ContatoMessage {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  authorRole: string;
  content: string;
  createdAt: string;
}

