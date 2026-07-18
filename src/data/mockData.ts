import { Member, Post, Comment, Photo, Event, Notification } from '../types';

export const INITIAL_MEMBERS: Member[] = [
  {
    id: "m_mateus",
    name: "Mateus Silva",
    email: "mateus.silva@igreja.org",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    role: "Líder",
    bio: "Apaixonado por Jesus, café e por ver nossa juventude crescendo no amor de Deus. Coordeno as atividades do grupo e estou sempre pronto para conversar!",
    instagram: "@mateus_silva_fe",
    joinedAt: "2023-01-15T14:30:00Z"
  },
  {
    id: "m_beatriz",
    name: "Beatriz Santos",
    email: "beatriz.santos@gmail.com",
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    role: "Membro",
    bio: "Estudante de Psicologia, tecladista no ministério de louvor e louca por livros. Acredito que fomos chamados para marcar nossa geração.",
    instagram: "@bia_santos_22",
    joinedAt: "2024-03-10T10:00:00Z"
  },
  {
    id: "m_lucas",
    name: "Lucas Oliveira",
    email: "lucas.oliveira@outlook.com",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    role: "Membro",
    bio: "Tocador de violão nas horas vagas, apaixonado por trilhas e pela criação de Deus. Faço parte da equipe de som e mídia.",
    instagram: "@lucas_oliveira99",
    joinedAt: "2023-08-22T18:15:00Z"
  },
  {
    id: "m_julia",
    name: "Julia Costa",
    email: "julia.costa@igreja.org",
    photoUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
    role: "Administrador",
    bio: "Responsável pelas redes sociais, fotos e eventos. Meu maior prazer é registrar a alegria do nosso grupo servindo a Deus.",
    instagram: "@ju_costa_foto",
    joinedAt: "2022-11-05T09:45:00Z"
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: "p1",
    title: "Retiro de Jovens 2026: Incendiar!",
    content: "Preparem os corações! Estão abertas as inscrições para o nosso Retiro de Jovens que acontecerá no próximo mês. Serão três dias de muita comunhão, louvor, ministrações marcantes e, claro, muita diversão e gincanas na chácara. Não deixe para a última hora pois as vagas são limitadas! Venha viver dias inesquecíveis e ser incendiado pelo amor de Deus.",
    imageUrl: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&q=80&w=800",
    category: "Aviso",
    authorId: "m_mateus",
    authorName: "Mateus Silva",
    authorPhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    createdAt: "2026-07-15T15:00:00Z",
    likes: 24,
    likedBy: ["m_beatriz", "m_lucas", "m_julia"],
    viewsCount: 154
  },
  {
    id: "p2",
    title: "Como manter uma vida devocional ativa no caos do dia a dia?",
    content: "Muitas vezes reclamamos que não temos tempo para orar ou ler a Bíblia. A faculdade, o trabalho e os compromissos sugam nossas energias. No entanto, a vida devocional não precisa ser um bloco rígido de 1 hora isolado do mundo. Podemos aprender a integrar momentos com Deus na nossa rotina: ouvindo um podcast edificante no trânsito, fazendo breves orações de gratidão ao longo do dia, e separando os primeiros 15 minutos do dia para ler um capítulo das Escrituras. Experimente colocar Deus em primeiro lugar nas pequenas coisas e veja sua perspectiva mudar!",
    imageUrl: "https://images.unsplash.com/photo-1504052434569-7c91838f9b48?auto=format&fit=crop&q=80&w=800",
    category: "Estudo",
    authorId: "m_beatriz",
    authorName: "Beatriz Santos",
    authorPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    createdAt: "2026-07-14T09:30:00Z",
    likes: 18,
    likedBy: ["m_mateus", "m_julia"],
    viewsCount: 98
  },
  {
    id: "p3",
    title: "Testemunho: O cuidado de Deus nas pequenas coisas",
    content: "Gente, queria compartilhar com vocês algo lindo que aconteceu comigo ontem. Eu estava me sentindo super pressionado com uma prova muito importante e também com algumas decisões pessoais. Decidi dar uma caminhada e, de repente, encontrei um folheto no chão com exatamente o versículo que eu precisava ler (Filipenses 4:6-7). Logo depois, o Mateus me mandou uma mensagem perguntando se eu estava bem e se precisava de oração. Deus usa as pessoas e os pequenos detalhes para nos lembrar que Ele está cuidando de tudo. Não desanime, Ele te ouve!",
    imageUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&q=80&w=800",
    category: "Testemunho",
    authorId: "m_lucas",
    authorName: "Lucas Oliveira",
    authorPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    createdAt: "2026-07-12T19:45:00Z",
    likes: 31,
    likedBy: ["m_mateus", "m_beatriz", "m_julia"],
    viewsCount: 210
  }
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: "c1",
    postId: "p1",
    authorId: "m_beatriz",
    authorName: "Beatriz Santos",
    authorPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
    content: "Já fiz a minha inscrição! Mal posso esperar para viver esses dias com vocês, vai ser sobrenatural! 🔥🙌",
    createdAt: "2026-07-15T15:30:00Z"
  },
  {
    id: "c2",
    postId: "p1",
    authorId: "m_lucas",
    authorName: "Lucas Oliveira",
    authorPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    content: "Esse ano a gincana é nossa! Vou preparar os violões pro luau também!",
    createdAt: "2026-07-15T16:15:00Z"
  },
  {
    id: "c3",
    postId: "p2",
    authorId: "m_mateus",
    authorName: "Mateus Silva",
    authorPhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    content: "Que texto fantástico, Bia! Essa dica dos primeiros 15 minutos muda vidas. Obrigado por compartilhar conosco.",
    createdAt: "2026-07-14T11:00:00Z"
  }
];

export const INITIAL_PHOTOS: Photo[] = [
  {
    id: "ph1",
    imageUrl: "https://images.unsplash.com/photo-1489641493513-ba4ee84ccea9?auto=format&fit=crop&q=80&w=800",
    description: "Luau de Inverno: Uma noite incrível de louvor ao ar livre, aqueceu demais o nosso coração!",
    authorId: "m_julia",
    authorName: "Julia Costa",
    createdAt: "2026-07-10T22:00:00Z",
    likes: 42,
    likedBy: ["m_mateus", "m_beatriz", "m_lucas"]
  },
  {
    id: "ph2",
    imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800",
    description: "Ação Social: Doação de cestas básicas para a comunidade do bairro. Servir é a nossa missão!",
    authorId: "m_julia",
    authorName: "Julia Costa",
    createdAt: "2026-07-05T14:00:00Z",
    likes: 38,
    likedBy: ["m_mateus", "m_beatriz", "m_lucas"]
  },
  {
    id: "ph3",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=800",
    description: "Encerramento do Culto de Jovens de sábado passado. Que comunhão maravilhosa!",
    authorId: "m_julia",
    authorName: "Julia Costa",
    createdAt: "2026-06-28T21:30:00Z",
    likes: 51,
    likedBy: ["m_mateus", "m_beatriz", "m_lucas"]
  }
];

export const INITIAL_EVENTS: Event[] = [
  {
    id: "ev1",
    title: "Luau de Adoração: Noite de Clamor",
    description: "Traga seu violão, uma manta quentinha, um lanche para compartilhar e um coração sedento por Deus! Vamos nos reunir à beira do lago na Chácara Recanto Verde para adorar juntos sob as estrelas. Um evento muito especial para toda a comunidade de jovens.",
    date: "2026-07-24",
    time: "19:30",
    location: "Chácara Recanto Verde - Setor de Lagos",
    imageUrl: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=600",
    isImportant: true,
    attendees: ["m_mateus", "m_beatriz", "m_lucas", "m_julia"],
    createdAt: "2026-07-16T08:00:00Z"
  },
  {
    id: "ev2",
    title: "Estudo Bíblico & Pizza: Série Relacionamentos",
    description: "Nesta quarta-feira começamos uma nova série de conversas sobre Relacionamentos Saudáveis sob a perspectiva de Deus. Depois do estudo, teremos nossa tradicional rodada de pizza para bater papo e descontrair.",
    date: "2026-07-22",
    time: "20:00",
    location: "Anexo da Igreja Central",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600",
    isImportant: false,
    attendees: ["m_mateus", "m_beatriz"],
    createdAt: "2026-07-16T08:15:00Z"
  },
  {
    id: "ev3",
    title: "Sopão Solidário: Acolhendo Corações",
    description: "Vamos nos reunir no sábado à tarde na cozinha da igreja para preparar e distribuir sopa nutritiva e cobertores para pessoas em situação de rua no centro da cidade. Participe e seja as mãos e os pés de Jesus na prática!",
    date: "2026-08-01",
    time: "14:00",
    location: "Cozinha da Igreja Central",
    imageUrl: "https://images.unsplash.com/photo-1541802645635-11f2286a7482?auto=format&fit=crop&q=80&w=600",
    isImportant: true,
    attendees: ["m_mateus", "m_julia", "m_lucas"],
    createdAt: "2026-07-16T08:30:00Z"
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    title: "🔥 Novo Evento Importante!",
    body: "O Luau de Adoração foi marcado para dia 24 de Julho às 19:30! Participe e traga seus amigos.",
    type: "event",
    targetId: "ev1",
    createdAt: "2026-07-16T08:05:00Z",
    isReadBy: []
  },
  {
    id: "n2",
    title: "📝 Novo Testemunho Publicado",
    body: "Lucas Oliveira compartilhou um lindo testemunho: 'O cuidado de Deus nas pequenas coisas'. Leia agora!",
    type: "post",
    targetId: "p3",
    createdAt: "2026-07-12T19:47:00Z",
    isReadBy: ["m_mateus"]
  }
];
