import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Eye, 
  MessageSquare, 
  Plus, 
  Search, 
  Tag, 
  X, 
  Send, 
  ChevronRight,
  TrendingUp,
  Award,
  Sparkles,
  BookOpen,
  Edit,
  Trash2,
  AlertTriangle,
  Pin,
  ExternalLink,
  Grid,
  List,
  Play,
  Film
} from 'lucide-react';
import { Post, Comment, Member } from '../types';
import { syncComments, createComment, toggleLikePost, incrementPostViews, updatePost, deletePost, togglePinPost } from '../lib/dbService';

interface VideoPreviewCardProps {
  key?: any;
  post: Post;
  onClick: () => void;
  currentUser: Member;
  allMembers: Member[];
  onDelete: (postId: string) => any;
  onEdit: (post: Post) => any;
  onTogglePin: (postId: string, pin: boolean) => any;
  onLike: (postId: string) => any;
}

function VideoPreviewCard({ post, onClick, currentUser, allMembers, onDelete, onEdit, onTogglePin, onLike }: VideoPreviewCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isHovered) {
        videoRef.current.play().catch((err) => {
          // Playback might be blocked by browser autoplay policy
          console.log("Autoplay blocked:", err);
        });
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isHovered]);

  const hasLiked = post.likedBy?.includes(currentUser.id);
  const hasVideo = !!post.videoUrl;
  const hasImage = !!post.imageUrl;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className="relative aspect-square sm:aspect-[4/5] rounded-[2rem] overflow-hidden border border-wine/10 bg-slate-950 shadow-sm cursor-pointer group transition-all duration-300 hover:shadow-lg hover:scale-102 flex flex-col justify-between"
    >
      {/* Background Media */}
      {hasVideo ? (
        <video
          ref={videoRef}
          src={post.videoUrl}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
          muted
          loop
          playsInline
        />
      ) : hasImage ? (
        <img
          src={post.imageUrl}
          alt={post.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
          referrerPolicy="no-referrer"
        />
      ) : (
        /* Text only placeholder (stylish gradient) */
        <div className="absolute inset-0 bg-gradient-to-tr from-wine via-wine-hover to-gold/20 flex flex-col justify-center items-center p-4 text-center">
          <BookOpen className="h-8 w-8 text-gold/80 mb-2" />
          <h4 className="font-display font-black text-white text-xs sm:text-sm leading-tight line-clamp-3">
            {post.title}
          </h4>
        </div>
      )}

      {/* Badges Overlay */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
        {post.isPinned ? (
          <span className="flex items-center space-x-1 rounded-full bg-gold/90 text-wine font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5">
            <Pin className="h-2 w-2 fill-wine text-wine" />
            <span>Fixado</span>
          </span>
        ) : (
          <span className="rounded-full bg-black/40 backdrop-blur-md text-white font-extrabold text-[8px] uppercase tracking-wider px-2.5 py-0.5">
            {post.category}
          </span>
        )}

        {hasVideo && (
          <span className="bg-wine/90 backdrop-blur-md p-1 rounded-full text-white">
            <Film className="h-3 w-3 text-gold" />
          </span>
        )}
      </div>

      {/* Info Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white z-10">
        <div className="flex items-center space-x-2">
          <img
            src={post.authorPhoto || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
            alt={post.authorName}
            className="h-5 w-5 rounded-full object-cover ring-1 ring-white/20"
            referrerPolicy="no-referrer"
          />
          <span className="text-[10px] font-extrabold text-white/95 truncate">{post.authorName}</span>
        </div>
        
        <p className="font-display text-xs sm:text-sm font-black mt-1 leading-snug line-clamp-2">
          {post.title}
        </p>

        {/* Snippet */}
        <p className="text-[9px] text-white/70 line-clamp-2 leading-relaxed mt-1 font-medium">
          {post.content}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] font-bold">
          <div className="flex items-center space-x-3">
            <span className="flex items-center text-rose-400">
              <Heart className={`h-3.5 w-3.5 mr-1 ${hasLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
              {post.likedBy?.length || 0}
            </span>
            <span className="flex items-center text-slate-300">
              <Eye className="h-3.5 w-3.5 mr-1" />
              {post.viewsCount || 0}
            </span>
          </div>

          {/* Quick Action buttons on hover */}
          <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
            {(currentUser.role === 'Administrador' || currentUser.id === post.authorId) && (
              <>
                <button
                  onClick={() => onEdit(post)}
                  className="p-1 rounded bg-white/10 text-white hover:bg-white/20"
                >
                  <Edit className="h-3 w-3" />
                </button>
                <button
                  onClick={() => onDelete(post.id)}
                  className="p-1 rounded bg-red-600/80 text-white hover:bg-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ImmersivePostCardProps {
  key?: any;
  post: Post;
  isActive: boolean;
  currentUser: Member;
  allMembers: Member[];
  onDelete: (postId: string) => void;
  onEdit: (post: Post) => void;
  onTogglePin: (postId: string, pin: boolean) => void;
  onLike: (postId: string) => void;
  onCommentClick: () => void;
}

function ImmersivePostCard({
  post,
  isActive,
  currentUser,
  allMembers,
  onDelete,
  onEdit,
  onTogglePin,
  onLike,
  onCommentClick
}: ImmersivePostCardProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        if (isPlaying) {
          videoRef.current.play().catch(err => {
            console.log("Autoplay blocked:", err);
          });
        } else {
          videoRef.current.pause();
        }
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isActive, isPlaying]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(!isMuted);
  };

  const hasLiked = post.likedBy?.includes(currentUser.id);
  const authorMember = allMembers.find(m => m.id === post.authorId);
  const authorRole = authorMember?.role || 'Membro';

  return (
    <div className="snap-start w-full h-[calc(100vh-4rem)] relative flex flex-col justify-center items-center overflow-hidden bg-slate-950 p-4 sm:p-6 md:p-8 select-none">
      
      {/* Floating Card Wrapper with Borders */}
      <div className="w-full max-w-md h-full rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border border-white/10 bg-neutral-900 shadow-2xl relative flex flex-col justify-center items-center">
      
      {/* Background Media */}
      <div className="absolute inset-0 w-full h-full flex items-center justify-center cursor-pointer" onClick={togglePlay}>
        {post.videoUrl ? (
          <video
            ref={videoRef}
            src={post.videoUrl}
            className="w-full h-full object-cover sm:object-contain bg-black"
            muted={isMuted}
            loop
            playsInline
          />
        ) : post.imageUrl ? (
          <img
            src={post.imageUrl}
            alt={post.title}
            className="w-full h-full object-cover sm:object-contain bg-neutral-900"
            referrerPolicy="no-referrer"
          />
        ) : (
          /* Theological Elegant Gradient Placeholder if no media */
          <div className="w-full h-full bg-gradient-to-br from-neutral-950 via-red-950 to-gold/10 flex flex-col justify-center items-center p-8 text-center">
            <BookOpen className="h-16 w-16 text-gold/60 mb-4 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gold mb-2">{post.category}</span>
            <h3 className="font-display font-black text-white text-lg sm:text-2xl leading-snug max-w-md uppercase tracking-tight">
              {post.title}
            </h3>
          </div>
        )}
      </div>

      {/* Play/Pause Overlay Indicator */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 pointer-events-none">
          <div className="h-16 w-16 rounded-full bg-black/50 flex items-center justify-center text-white">
            <Play className="h-8 w-8 fill-white text-white translate-x-0.5 animate-pulse" />
          </div>
        </div>
      )}

      {/* Video Volume Mute/Unmute Indicator */}
      {post.videoUrl && (
        <button
          onClick={toggleMute}
          className="absolute top-20 right-4 z-20 h-10 w-10 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-all hover:bg-black/80 active:scale-95 cursor-pointer"
        >
          {isMuted ? (
            <span className="text-xs font-black">🔇</span>
          ) : (
            <span className="text-xs font-black">🔊</span>
          )}
        </button>
      )}

      {/* Top Gradient Shadow */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none z-10" />

      {/* Bottom Gradient Shadow */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none z-10" />

      {/* Left Bottom Overlay (Author Info, Title, Content) */}
      <div className="absolute left-4 bottom-4 right-16 z-20 text-white max-w-lg pointer-events-auto">
        <div className="flex items-center space-x-3 mb-3">
          <img
            src={post.authorPhoto || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
            alt={post.authorName}
            className="h-10 w-10 rounded-xl object-cover ring-2 ring-red-500/50"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-extrabold text-white">{post.authorName}</span>
              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${
                authorRole === 'Administrador' 
                  ? 'bg-red-700 text-white' 
                  : authorRole === 'Líder' 
                    ? 'bg-amber-600 text-white' 
                    : 'bg-neutral-600 text-white'
              }`}>
                {authorRole}
              </span>
            </div>
            <p className="text-[9px] text-neutral-300 font-semibold mt-0.5">
              {new Date(post.createdAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
            </p>
          </div>
        </div>

        {post.isPinned && (
          <span className="inline-flex items-center space-x-1 rounded-full bg-gold/90 text-wine font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 mb-2">
            <Pin className="h-2 w-2 fill-wine text-wine" />
            <span>Fixado</span>
          </span>
        )}

        <h3 className="font-display font-black text-sm sm:text-base text-white uppercase tracking-tight mb-1.5 leading-snug drop-shadow-md">
          {post.title}
        </h3>

        <p className="text-[11px] text-neutral-200/90 leading-relaxed font-semibold drop-shadow-xs line-clamp-3 overflow-y-auto max-h-24 pr-2">
          {post.content}
        </p>

        <div className="flex items-center space-x-2 mt-3">
          <span className="rounded-full bg-white/10 backdrop-blur-md text-[9px] font-extrabold text-gold uppercase tracking-wider px-2.5 py-0.5 border border-white/5">
            {post.category}
          </span>
          {post.externalLink && (
            <a
              href={post.externalLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 rounded-full bg-wine/85 backdrop-blur-md hover:bg-wine text-white text-[9px] font-black px-2.5 py-0.5 border border-wine/20 transition-all"
            >
              <ExternalLink className="h-2.5 w-2.5 text-gold" />
              <span>Link</span>
            </a>
          )}
        </div>
      </div>

      {/* Right Vertical Action Bar (Like, Comment, Pin, Edit, Delete) */}
      <div className="absolute right-4 bottom-6 z-20 flex flex-col items-center space-y-4 pointer-events-auto">
        
        {/* Like Button */}
        <div className="flex flex-col items-center">
          <button
            onClick={() => onLike(post.id)}
            className={`h-11 w-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              hasLiked 
                ? 'bg-rose-600 text-white scale-105 shadow-lg shadow-rose-600/35' 
                : 'bg-black/60 backdrop-blur-md border border-white/10 text-white hover:scale-105'
            }`}
          >
            <Heart className={`h-5 w-5 ${hasLiked ? 'fill-white text-white' : ''}`} />
          </button>
          <span className="text-[10px] font-black text-white mt-1 drop-shadow-md">{post.likedBy?.length || 0}</span>
        </div>

        {/* Comment Button */}
        <div className="flex flex-col items-center">
          <button
            onClick={onCommentClick}
            className="h-11 w-11 rounded-full bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-all hover:scale-105 cursor-pointer animate-pulse"
          >
            <MessageSquare className="h-5 w-5" />
          </button>
          <span className="text-[10px] font-black text-white mt-1 drop-shadow-md">Comentar</span>
        </div>

        {/* Edit Button (Leader owns it, Admin owns all) */}
        {(currentUser.role === 'Administrador' || currentUser.id === post.authorId) && (
          <button
            onClick={() => onEdit(post)}
            className="h-10 w-10 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-amber-400 hover:text-amber-300 transition-all hover:scale-105 cursor-pointer"
            title="Editar Publicação"
          >
            <Edit className="h-4.5 w-4.5" />
          </button>
        )}

        {/* Delete Button (Leader owns it, Admin owns all) */}
        {(currentUser.role === 'Administrador' || currentUser.id === post.authorId) && (
          <button
            onClick={() => onDelete(post.id)}
            className="h-10 w-10 rounded-xl bg-black/60 backdrop-blur-md border border-red-900/45 flex items-center justify-center text-red-500 hover:text-red-400 transition-all hover:scale-105 cursor-pointer"
            title="Excluir Publicação"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}

        {/* Pin Button (Admin Only) */}
        {currentUser.role === 'Administrador' && (
          <button
            onClick={() => onTogglePin(post.id, !post.isPinned)}
            className={`h-10 w-10 rounded-xl flex items-center justify-center transition-all hover:scale-105 cursor-pointer ${
              post.isPinned 
                ? 'bg-amber-500 text-slate-900 shadow-md shadow-amber-500/20' 
                : 'bg-black/60 backdrop-blur-md border border-white/10 text-slate-400 hover:text-white'
            }`}
            title={post.isPinned ? "Desafixar" : "Fixar"}
          >
            <Pin className={`h-4.5 w-4.5 ${post.isPinned ? 'fill-slate-900 text-slate-900' : ''}`} />
          </button>
        )}

      </div>

      </div>

    </div>
  );
}

interface FeedForYouProps {
  posts: Post[];
  currentUser: Member;
  allMembers: Member[];
  isForYouOnly: boolean; // true = sorted by popularity, false = sorted by date
  onCreatePost: (
    title: string,
    content: string,
    category: Post['category'],
    imageUrl?: string,
    videoUrl?: string,
    externalLink?: string
  ) => Promise<void>;
  setSelectedMemberId: (id: string | null) => void;
  setCurrentTab: (tab: string) => void;
}

export default function FeedForYou({
  posts,
  currentUser,
  allMembers,
  isForYouOnly,
  onCreatePost,
  setSelectedMemberId,
  setCurrentTab
}: FeedForYouProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postComments, setPostComments] = useState<Comment[]>([]);
  const [viewMode, setViewMode] = useState<'imersivo' | 'grid' | 'list'>('imersivo');
  const [activePostIndex, setActivePostIndex] = useState(0);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const handleScroll = () => {
    if (containerRef.current) {
      const scrollTop = containerRef.current.scrollTop;
      const clientHeight = containerRef.current.clientHeight;
      if (clientHeight > 0) {
        const index = Math.round(scrollTop / clientHeight);
        setActivePostIndex(index);
      }
    }
  };
  
  // Create Post Form States
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<Post['category']>('Geral');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newExternalLink, setNewExternalLink] = useState('');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  // Edit Post Form States
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategory, setEditCategory] = useState<Post['category']>('Geral');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editExternalLink, setEditExternalLink] = useState('');
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNewVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 750 * 1024 * 1024) {
        alert("O tamanho do vídeo deve ser no máximo de 750MB! Se o vídeo for excessivamente grande, use a opção de colar um link para evitar lentidão.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewVideoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 750 * 1024 * 1024) {
        alert("O tamanho do vídeo deve ser no máximo de 750MB! Se o vídeo for excessivamente grande, use a opção de colar um link para evitar lentidão.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditVideoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // New Comment State
  const [newCommentContent, setNewCommentContent] = useState('');

  // Handle post detail subscription
  useEffect(() => {
    if (!selectedPost) {
      setPostComments([]);
      return;
    }

    // Increment views count in database
    incrementPostViews(selectedPost.id);

    // Sync comments in real-time
    const unsubscribe = syncComments(selectedPost.id, (comments) => {
      setPostComments(comments);
    });

    return () => unsubscribe();
  }, [selectedPost]);

  // Categories list
  const categories: string[] = ['Todos', 'Aviso', 'Estudo', 'Testemunho', 'Geral'];

  // Score posts by popularity: likes count * 3 + viewsCount
  const getPostScore = (p: Post) => {
    const likesCount = p.likedBy?.length || 0;
    const views = p.viewsCount || 0;
    return (likesCount * 3) + views;
  };

  // Filter and sort posts
  const processedPosts = [...posts]
    .filter((post) => {
      const matchesSearch = 
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.authorName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        selectedCategory === 'Todos' || post.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      // Pin sorting: pinned posts first
      const pinA = a.isPinned ? 1 : 0;
      const pinB = b.isPinned ? 1 : 0;
      if (pinA !== pinB) {
        return pinB - pinA;
      }
      
      // If both are pinned, order by the exact pinned date (most recently pinned at the very top)
      if (a.isPinned && b.isPinned) {
        const timeA = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
        const timeB = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
        if (timeA !== timeB) {
          return timeB - timeA;
        }
      }
      
      if (isForYouOnly) {
        // Popularity score descending
        return getPostScore(b) - getPostScore(a);
      }
      // Chronological descending
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Top 3 popular posts for sidebar
  const trendingPosts = [...posts]
    .sort((a, b) => getPostScore(b) - getPostScore(a))
    .slice(0, 3);

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    try {
      setIsSubmittingPost(true);
      await onCreatePost(
        newTitle.trim(),
        newContent.trim(),
        newCategory,
        newImageUrl.trim() || undefined,
        newVideoUrl.trim() || undefined,
        newExternalLink.trim() || undefined
      );
      
      // Reset form & close modal
      setNewTitle('');
      setNewContent('');
      setNewCategory('Geral');
      setNewImageUrl('');
      setNewVideoUrl('');
      setNewExternalLink('');
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const handleEditPostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editTitle.trim() || !editContent.trim()) return;

    try {
      setIsSubmittingEdit(true);
      const updated: Post = {
        ...editingPost,
        title: editTitle.trim(),
        content: editContent.trim(),
        category: editCategory,
      };
      if (editImageUrl.trim()) {
        updated.imageUrl = editImageUrl.trim();
      } else {
        delete updated.imageUrl;
      }
      if (editVideoUrl.trim()) {
        updated.videoUrl = editVideoUrl.trim();
      } else {
        delete updated.videoUrl;
      }
      if (editExternalLink.trim()) {
        updated.externalLink = editExternalLink.trim();
      } else {
        delete updated.externalLink;
      }
      
      await updatePost(updated);
      setEditingPost(null);
      if (selectedPost?.id === updated.id) {
        setSelectedPost(updated);
      }
    } catch (err) {
      console.error("Erro ao editar postagem:", err);
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePost(postId);
      if (selectedPost?.id === postId) {
        setSelectedPost(null);
      }
    } catch (err) {
      console.error("Erro ao excluir postagem:", err);
    }
  };

  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !newCommentContent.trim()) return;

    const commentId = `comment_${Date.now()}`;
    const comment: Comment = {
      id: commentId,
      postId: selectedPost.id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorPhoto: currentUser.photoUrl,
      content: newCommentContent.trim(),
      createdAt: new Date().toISOString()
    };

    try {
      await createComment(selectedPost.id, comment);
      setNewCommentContent('');
    } catch (err) {
      console.error("Erro ao comentar:", err);
    }
  };

  const getCategoryStyles = (cat: Post['category']) => {
    switch (cat) {
      case 'Aviso':
        return 'bg-orange-50 text-orange-700 ring-1 ring-orange-100';
      case 'Estudo':
        return 'bg-sky-50 text-sky-700 ring-1 ring-sky-100';
      case 'Testemunho':
        return 'bg-purple-50 text-purple-700 ring-1 ring-purple-100';
      default:
        return 'bg-slate-50 text-slate-700 ring-1 ring-slate-100';
    }
  };

  const navigateToAuthorProfile = (authorId: string) => {
    setSelectedMemberId(authorId);
    setCurrentTab('members');
  };

  return (
    <div className={`mx-auto transition-all ${
      viewMode === 'imersivo' 
        ? 'w-full max-w-none px-0 py-0 bg-slate-950' 
        : 'max-w-7xl px-4 py-8 sm:px-6 lg:px-8 bg-white'
    }`}>
      {viewMode === 'imersivo' ? (
        /* TikTok-Style Immersive Post Feed */
        <div className="relative w-full h-[calc(100vh-4rem)] bg-slate-950 overflow-hidden flex flex-col animate-in fade-in duration-300">
          
          {/* Floating Glass Controls Header */}
          <div className="absolute top-4 left-4 right-4 z-30 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-white shadow-xl">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Pesquisar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-11 pr-4 text-xs text-white outline-none focus:border-gold focus:bg-black/40"
              />
            </div>

            <div className="flex items-center space-x-1 bg-white/5 p-1 rounded-xl shrink-0 border border-white/5">
              <button
                type="button"
                onClick={() => setViewMode('imersivo')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  viewMode === 'imersivo' ? 'bg-wine text-white shadow-sm' : 'text-neutral-300 hover:text-white'
                }`}
                title="Feed Imersivo (Estilo TikTok)"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Imersivo</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  viewMode === 'grid' ? 'bg-wine text-white shadow-sm' : 'text-neutral-300 hover:text-white'
                }`}
                title="Grade de Mídia"
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Mídia</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  viewMode === 'list' ? 'bg-wine text-white shadow-sm' : 'text-neutral-300 hover:text-white'
                }`}
                title="Feed Clássico"
              >
                <List className="h-3.5 w-3.5" />
                <span>Clássico</span>
              </button>
            </div>

            {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center justify-center space-x-1 rounded-xl bg-wine px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-wine-hover transition-all"
              >
                <Plus className="h-3.5 w-3.5 stroke-[3]" />
                <span>Novo Post</span>
              </button>
            )}
          </div>

          {/* Categories floating row right below header */}
          <div className="absolute top-24 left-4 right-4 z-30 flex space-x-1.5 overflow-x-auto pb-1.5 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-1.5 text-[10px] font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-gold text-slate-950 shadow-md'
                    : 'bg-black/50 border border-white/10 text-neutral-300 hover:bg-black/75 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Snap scrolling Posts Stream */}
          {processedPosts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-950 text-white">
              <span className="text-4xl">✍️</span>
              <h3 className="mt-4 font-display font-bold text-white">Nenhuma postagem encontrada</h3>
              <p className="mt-1 max-w-xs text-xs text-neutral-400">
                {currentUser.role === 'Administrador' || currentUser.role === 'Líder'
                  ? 'Seja o primeiro a postar! Clique no botão "Novo Post" acima.'
                  : 'Aguarde os administradores ou líderes realizarem novas postagens.'}
              </p>
            </div>
          ) : (
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className="w-full h-full overflow-y-scroll snap-y snap-mandatory scrollbar-none"
            >
              {processedPosts.map((post, index) => (
                <ImmersivePostCard
                  key={post.id}
                  post={post}
                  isActive={index === activePostIndex}
                  currentUser={currentUser}
                  allMembers={allMembers}
                  onDelete={(id) => setPostToDelete(id)}
                  onEdit={(p) => {
                    setEditingPost(p);
                    setEditTitle(p.title);
                    setEditContent(p.content);
                    setEditCategory(p.category);
                    setEditImageUrl(p.imageUrl || '');
                    setEditVideoUrl(p.videoUrl || '');
                    setEditExternalLink(p.externalLink || '');
                  }}
                  onTogglePin={async (id, pin) => {
                    try {
                      await togglePinPost(id, pin);
                    } catch (err) {
                      console.error("Erro ao fixar:", err);
                    }
                  }}
                  onLike={(id) => toggleLikePost(id, currentUser.id)}
                  onCommentClick={() => setSelectedPost(post)}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Standard Dashboard / Grid & List View Mode */
        <>
          {/* Hero Banner / Highlight */}
          <div className="relative mb-8 overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-wine via-wine-hover to-wine p-8 sm:p-10 shadow-xl shadow-wine-light/50 text-white animate-in fade-in duration-300">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-gold/10 blur-3xl"></div>
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center space-x-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                {isForYouOnly ? <Sparkles className="h-3.5 w-3.5 text-gold" /> : <BookOpen className="h-3.5 w-3.5 text-gold" />}
                <span>{isForYouOnly ? 'Destaques' : 'posts'}</span>
              </span>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold tracking-tight uppercase">
                {isForYouOnly 
                  ? 'Destaques' 
                  : 'posts'}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-wine-light/80 leading-relaxed font-semibold">
                {isForYouOnly 
                  ? 'Acompanhe as publicações mais relevantes e interagidas pela comunidade de jovens.' 
                  : 'Espaço de partilha, notícias, avisos importantes, estudos bíblicos, testemunhos de fé e momentos marcantes do nosso grupo de jovens.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            
            {/* Main Feed Column */}
            <div className="lg:col-span-12 space-y-6">
              
              {/* Controls bar: Search & Filter & Create button */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-[2rem] border border-wine/10 bg-white p-5 shadow-sm">
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Pesquisar títulos, textos ou autores..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/10 py-2.5 pl-11 pr-4 text-sm outline-none transition-all focus:border-wine focus:bg-white focus:ring-1 focus:ring-wine/20"
                    id="feed-search"
                  />
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode('imersivo')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'imersivo'
                        ? 'bg-wine text-white shadow-sm'
                        : 'text-slate-500 hover:text-wine'
                    }`}
                    title="Feed Imersivo (Estilo TikTok)"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Imersivo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'grid'
                        ? 'bg-wine text-white shadow-sm'
                        : 'text-slate-500 hover:text-wine'
                    }`}
                    title="Grade de Mídia"
                  >
                    <Grid className="h-3.5 w-3.5" />
                    <span>Mídia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-wine text-white shadow-sm'
                        : 'text-slate-500 hover:text-wine'
                    }`}
                    title="Feed Clássico"
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>Clássico</span>
                  </button>
                </div>
                
                {(currentUser.role === 'Administrador' || currentUser.role === 'Líder') && (
                  <button
                    id="btn-create-post"
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center space-x-2 rounded-2xl bg-wine px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-wine-light/50 hover:bg-wine-hover transition-all hover:scale-102 active:scale-98 animate-pulse"
                  >
                    <Plus className="h-4 w-4 stroke-[3]" />
                    <span>Escrever Post</span>
                  </button>
                )}
              </div>

              {/* Horizontal Category List */}
              <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    id={`cat-filter-${cat}`}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-2xl px-5 py-2.5 text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-wine text-white shadow-md shadow-wine-light/50'
                        : 'bg-white border border-wine/10 text-slate-500 hover:bg-wine-light hover:text-wine'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Posts List */}
              {processedPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
                  <span className="text-4xl">✍️</span>
                  <h3 className="mt-4 font-display font-bold text-slate-700">Nenhuma postagem encontrada</h3>
                  <p className="mt-1 max-w-xs text-xs text-slate-400">
                    {currentUser.role === 'Administrador' || currentUser.role === 'Líder'
                      ? 'Seja o primeiro a postar! Clique no botão "Escrever Post" acima.'
                      : 'Aguarde os administradores ou líderes realizarem novas postagens.'}
                  </p>
                </div>
              ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {processedPosts.map((post) => (
                <VideoPreviewCard
                  key={post.id}
                  post={post}
                  onClick={() => setSelectedPost(post)}
                  currentUser={currentUser}
                  allMembers={allMembers}
                  onDelete={handleDeletePost}
                  onEdit={(p) => {
                    setEditingPost(p);
                    setEditTitle(p.title);
                    setEditContent(p.content);
                    setEditCategory(p.category);
                    setEditImageUrl(p.imageUrl || '');
                    setEditVideoUrl(p.videoUrl || '');
                    setEditExternalLink(p.externalLink || '');
                  }}
                  onTogglePin={async (id, pin) => {
                    try {
                      await togglePinPost(id, pin);
                    } catch (err) {
                      console.error("Erro ao fixar:", err);
                    }
                  }}
                  onLike={(id) => toggleLikePost(id, currentUser.id)}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {processedPosts.map((post) => {
                const hasLiked = post.likedBy?.includes(currentUser.id);
                const authorMember = allMembers.find(m => m.id === post.authorId);
                const authorRole = authorMember?.role || 'Membro';
                return (
                  <article 
                    key={post.id} 
                    id={`post-card-${post.id}`}
                    className="group overflow-hidden rounded-[2.5rem] border border-wine/10 bg-white shadow-sm hover:shadow-md transition-all duration-300 p-2"
                  >
                    {/* Media section (Video OR Image) */}
                    {post.videoUrl ? (
                      <div className="relative w-full overflow-hidden rounded-[2rem] bg-black max-h-96 flex items-center justify-center">
                        <video 
                          src={post.videoUrl} 
                          className="w-full max-h-96 object-contain" 
                          controls 
                          playsInline
                        />
                      </div>
                    ) : post.imageUrl ? (
                      <div 
                        className="relative h-48 sm:h-64 w-full overflow-hidden cursor-pointer rounded-[2rem]"
                        onClick={() => setSelectedPost(post)}
                      >
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
                      </div>
                    ) : null}
                    
                    <div className="p-6 pt-5">
                      {/* Pinned status banner */}
                      {post.isPinned && (
                        <div className="flex items-center space-x-1.5 text-gold text-[10px] font-black uppercase tracking-wider px-3 py-1 bg-gold-light rounded-full w-fit mb-3 border border-gold/20 animate-bounce">
                          <Pin className="h-3 w-3 fill-gold text-gold" />
                          <span>Postagem Fixada</span>
                        </div>
                      )}

                      {/* Category and date */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center space-x-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${getCategoryStyles(post.category)}`}>
                            <Tag className="h-3 w-3" />
                            <span>{post.category}</span>
                          </span>
                          
                          {/* Pin / Edit / Delete buttons */}
                          <div className="flex items-center space-x-1">
                            {/* Administrator Pin Toggle Button */}
                            {currentUser.role === 'Administrador' && (
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  try {
                                    await togglePinPost(post.id, !post.isPinned);
                                  } catch (err) {
                                    console.error("Erro ao fixar postagem:", err);
                                  }
                                }}
                                className={`p-1 rounded-lg border ${
                                  post.isPinned 
                                    ? 'border-gold bg-gold-light text-wine hover:bg-gold-light/80' 
                                    : 'border-wine/10 bg-white text-slate-400 hover:text-wine hover:bg-wine-light'
                                } transition-colors`}
                                title={post.isPinned ? "Desafixar postagem" : "Fixar postagem"}
                              >
                                <Pin className={`h-3 w-3 ${post.isPinned ? 'fill-wine text-wine' : ''}`} />
                              </button>
                            )}

                            {/* Edit/Delete buttons if authorized (Admin or the Author themselves) */}
                            {(currentUser.role === 'Administrador' || currentUser.id === post.authorId) && (
                              <>
                                <button
                                  id={`edit-post-${post.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingPost(post);
                                    setEditTitle(post.title);
                                    setEditContent(post.content);
                                    setEditCategory(post.category);
                                    setEditImageUrl(post.imageUrl || '');
                                    setEditVideoUrl(post.videoUrl || '');
                                    setEditExternalLink(post.externalLink || '');
                                  }}
                                  className="p-1 rounded-lg border border-wine/10 bg-white hover:bg-wine-light hover:text-wine text-slate-400 transition-colors"
                                  title="Editar postagem"
                                >
                                  <Edit className="h-3 w-3" />
                                </button>
                                <button
                                  id={`delete-post-${post.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPostToDelete(post.id);
                                  }}
                                  className="p-1 rounded-lg border border-red-100 bg-white hover:bg-red-50 hover:text-red-600 text-slate-400 transition-colors"
                                  title="Excluir postagem"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {new Date(post.createdAt).toLocaleDateString('pt-BR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </span>
                      </div>

                      {/* Post Title */}
                      <h3 
                        onClick={() => setSelectedPost(post)}
                        className="mt-3.5 font-display text-2xl font-extrabold text-slate-800 cursor-pointer hover:text-wine transition-colors leading-tight"
                      >
                        {post.title}
                      </h3>

                      {/* Snippet */}
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-500">
                        {post.content}
                      </p>

                      {/* Optional External Link Button */}
                      {post.externalLink && (
                        <div className="mt-3.5">
                          <a 
                            href={post.externalLink.startsWith('http') ? post.externalLink : `https://${post.externalLink}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center space-x-1.5 rounded-xl bg-gold-light text-wine hover:bg-gold-light/80 border border-gold/20 px-3.5 py-1.5 text-xs font-bold transition-all"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-wine" />
                            <span>Acessar Link</span>
                          </a>
                        </div>
                      )}

                      {/* Footer: Author & interactions */}
                      <div className="mt-6 flex items-center justify-between pt-5 border-t border-wine/10">
                        
                        {/* Author Link */}
                        <div 
                          onClick={() => navigateToAuthorProfile(post.authorId)}
                          className="flex cursor-pointer items-center space-x-2.5 hover:opacity-85 transition-opacity"
                        >
                          <img
                            src={post.authorPhoto || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
                            alt={post.authorName}
                            className="h-9 w-9 rounded-xl object-cover ring-2 ring-wine/10"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-700 leading-none">{post.authorName}</p>
                            <span className={`text-[9px] font-black mt-1 block uppercase tracking-wider ${
                              authorRole === 'Administrador' 
                                ? 'text-wine' 
                                : authorRole === 'Líder' 
                                  ? 'text-gold' 
                                  : 'text-slate-400'
                            }`}>{authorRole}</span>
                          </div>
                        </div>

                        {/* Interactions */}
                        <div className="flex items-center space-x-4">
                          {/* Likes */}
                          <button
                            id={`like-post-${post.id}`}
                            onClick={() => toggleLikePost(post.id, currentUser.id)}
                            className={`flex items-center space-x-1.5 text-xs font-bold transition-colors ${
                              hasLiked 
                                ? 'text-rose-600 hover:text-rose-700' 
                                : 'text-slate-400 hover:text-rose-500'
                            }`}
                          >
                            <Heart className={`h-4.5 w-4.5 transition-transform ${hasLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                            <span>{post.likedBy?.length || 0}</span>
                          </button>

                          {/* Comments */}
                          <button
                            onClick={() => setSelectedPost(post)}
                            className="flex items-center space-x-1.5 text-xs font-bold text-slate-400 hover:text-wine transition-colors"
                          >
                            <MessageSquare className="h-4.5 w-4.5" />
                            <span>Comentar</span>
                          </button>

                          {/* Views */}
                          <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-400">
                            <Eye className="h-4.5 w-4.5" />
                            <span>{post.viewsCount || 0}</span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

        </div>
      </div>
        </>
      )}

      {/* CREATE POST MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display font-bold text-slate-800 flex items-center space-x-2">
                <span>📝 Nova Postagem</span>
              </h3>
              <button 
                id="close-create-post-modal"
                onClick={() => setIsCreateModalOpen(false)}
                className="rounded-full p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePostSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Título</label>
                <input
                  type="text"
                  required
                  placeholder="Dê um título atraente para a postagem..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-wine"
                  id="post-form-title"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Categoria</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Post['category'])}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-wine"
                    id="post-form-category"
                  >
                    <option value="Geral">Geral</option>
                    <option value="Aviso">Aviso</option>
                    <option value="Estudo">Estudo</option>
                    <option value="Testemunho">Testemunho</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Imagem da Postagem</label>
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
                      <span>Carregar Imagem</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Video and Link Inputs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Vídeo da Postagem (Opcional)</label>
                  <div className="flex items-center space-x-2.5">
                    {newVideoUrl ? (
                      <div className="relative h-11 w-11 rounded-lg overflow-hidden shrink-0 border border-wine/10 bg-black flex items-center justify-center">
                        <span className="text-xs">🎥</span>
                      </div>
                    ) : (
                      <div className="h-11 w-11 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center shrink-0 text-[10px] text-slate-400">
                        Sem Vídeo
                      </div>
                    )}
                    <label className="flex-1 flex items-center justify-center space-x-1.5 rounded-xl border border-dashed border-slate-300 hover:border-wine hover:bg-wine-light/20 py-2.5 px-3 text-xs font-bold text-slate-600 cursor-pointer transition-colors">
                      <span>Carregar Vídeo (Máx 750MB)</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleNewVideoChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Link Externo (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Cole um link aqui (ex: youtube.com/...)"
                    value={newExternalLink}
                    onChange={(e) => setNewExternalLink(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-wine"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Conteúdo</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Escreva sua mensagem aqui, compartilhe o que está em seu coração..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-wine"
                  id="post-form-content"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPost}
                  id="submit-new-post"
                  className="rounded-xl bg-wine px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-wine-light hover:bg-wine-hover disabled:opacity-50"
                >
                  {isSubmittingPost ? 'Publicando...' : 'Publicar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT POST MODAL */}
      {editingPost && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-[2.5rem] bg-white p-8 shadow-2xl border border-wine/10 my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-wine/10 pb-4">
              <h3 className="font-display font-black text-slate-800 flex items-center space-x-2">
                <span>✏️ Editar Postagem</span>
              </h3>
              <button 
                id="close-edit-post-modal"
                onClick={() => setEditingPost(null)}
                className="rounded-full p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditPostSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Título</label>
                <input
                  type="text"
                  required
                  placeholder="Dê um título atraente para a postagem..."
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-2.5 text-xs outline-none focus:border-wine focus:bg-white"
                  id="edit-post-form-title"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Categoria</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as Post['category'])}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-2.5 text-xs outline-none focus:border-wine focus:bg-white"
                    id="edit-post-form-category"
                  >
                    <option value="Geral">Geral</option>
                    <option value="Aviso">Aviso</option>
                    <option value="Estudo">Estudo</option>
                    <option value="Testemunho">Testemunho</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Imagem da Postagem</label>
                  <div className="flex items-center space-x-2.5">
                    {editImageUrl ? (
                      <div className="relative h-11 w-11 rounded-lg overflow-hidden shrink-0 border border-wine/10">
                        <img src={editImageUrl} alt="Preview" className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-11 w-11 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center shrink-0 text-[10px] text-slate-400">
                        Sem Foto
                      </div>
                    )}
                    <label className="flex-1 flex items-center justify-center space-x-1.5 rounded-xl border border-dashed border-slate-300 hover:border-wine hover:bg-wine-light/20 py-2 px-3 text-xs font-bold text-slate-600 cursor-pointer transition-colors">
                      <span>Carregar Imagem</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Video and Link Inputs */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Vídeo da Postagem (Opcional)</label>
                  <div className="flex items-center space-x-2.5">
                    {editVideoUrl ? (
                      <div className="relative h-11 w-11 rounded-lg overflow-hidden shrink-0 border border-wine/10 bg-black flex items-center justify-center">
                        <span className="text-xs">🎥</span>
                      </div>
                    ) : (
                      <div className="h-11 w-11 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center shrink-0 text-[10px] text-slate-400">
                        Sem Vídeo
                      </div>
                    )}
                    <label className="flex-1 flex items-center justify-center space-x-1.5 rounded-xl border border-dashed border-slate-300 hover:border-wine hover:bg-wine-light/20 py-2 px-3 text-xs font-bold text-slate-600 cursor-pointer transition-colors">
                      <span>Carregar Vídeo (Máx 750MB)</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleEditVideoChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Link Externo (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Cole um link aqui (ex: youtube.com/...)"
                    value={editExternalLink}
                    onChange={(e) => setEditExternalLink(e.target.value)}
                    className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-2.5 text-xs outline-none focus:border-wine focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Conteúdo</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Escreva sua mensagem aqui, compartilhe o que está em seu coração..."
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full rounded-xl border border-wine/10 bg-wine-light/5 px-4 py-2.5 text-xs outline-none focus:border-wine focus:bg-white resize-none"
                  id="edit-post-form-content"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-wine/10">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="rounded-xl border border-wine/10 px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  id="submit-edit-post"
                  className="rounded-xl bg-wine px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-wine-light hover:bg-wine-hover"
                >
                  {isSubmittingEdit ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POST DETAILS & COMMENT SECTION MODAL */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryStyles(selectedPost.category)}`}>
                  {selectedPost.category}
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date(selectedPost.createdAt).toLocaleDateString('pt-BR', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <button 
                id="close-post-details"
                onClick={() => setSelectedPost(null)}
                className="rounded-full p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Post image / video */}
            {selectedPost.videoUrl ? (
              <div className="relative w-full overflow-hidden rounded-xl bg-black mb-4 max-h-96 flex items-center justify-center">
                <video 
                  src={selectedPost.videoUrl} 
                  className="w-full max-h-96 object-contain" 
                  controls 
                  playsInline
                />
              </div>
            ) : selectedPost.imageUrl ? (
              <img
                src={selectedPost.imageUrl}
                alt={selectedPost.title}
                className="w-full max-h-72 object-cover rounded-xl mb-4"
                referrerPolicy="no-referrer"
              />
            ) : null}

            {/* Author */}
            <div className="flex items-center space-x-3 mb-4">
              <img
                src={selectedPost.authorPhoto || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"}
                alt={selectedPost.authorName}
                className="h-10 w-10 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-xs font-bold text-slate-700">{selectedPost.authorName}</p>
                <span className="text-[10px] text-slate-400">Autor do Post</span>
              </div>
            </div>

            {/* Title & Body */}
            <h2 className="font-display text-2xl font-extrabold text-slate-800 leading-tight">
              {selectedPost.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
              {selectedPost.content}
            </p>

            {/* Optional Link inside details modal */}
            {selectedPost.externalLink && (
              <div className="mt-4">
                <a 
                  href={selectedPost.externalLink.startsWith('http') ? selectedPost.externalLink : `https://${selectedPost.externalLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 rounded-xl bg-gold-light text-wine hover:bg-gold-light/80 border border-gold/20 px-3.5 py-1.5 text-xs font-bold transition-all"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-wine" />
                  <span>Acessar Link</span>
                </a>
              </div>
            )}

            {/* Likes summary */}
            <div className="mt-6 flex items-center space-x-4 border-y border-slate-50 py-3 text-xs text-slate-400">
              <span className="flex items-center font-bold text-rose-500">
                <Heart className="h-4 w-4 mr-1 fill-rose-500" /> {selectedPost.likedBy?.length || 0} curtidas
              </span>
              <span>•</span>
              <span>{postComments.length} comentários</span>
            </div>

            {/* Comments Area */}
            <div className="mt-6 space-y-4">
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500">
                Comentários
              </h4>

              {/* Comment list */}
              <div className="max-h-56 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {postComments.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">Sem comentários ainda. Deixe sua opinião!</p>
                ) : (
                  postComments.map((comment) => (
                    <div key={comment.id} className="flex items-start space-x-2.5 bg-slate-50 rounded-xl p-3">
                      <img
                        src={comment.authorPhoto}
                        alt={comment.authorName}
                        className="h-7 w-7 rounded-full object-cover shrink-0 mt-0.5"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-700">{comment.authorName}</p>
                          <span className="text-[9px] text-slate-400">
                            {new Date(comment.createdAt).toLocaleDateString('pt-BR', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleAddCommentSubmit} className="flex space-x-2 pt-2">
                <input
                  type="text"
                  required
                  placeholder="Adicione um comentário edificante..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs outline-none focus:border-amber-500 focus:bg-white"
                  id="comment-input"
                />
                <button
                  type="submit"
                  id="submit-comment"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {postToDelete && (
        <div className="fixed inset-0 z-50 flex justify-center items-start overflow-y-auto p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-[2.5rem] bg-white p-6 shadow-2xl border border-red-100 my-auto animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4 animate-pulse">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="font-display font-black text-slate-800 text-lg leading-tight">Excluir Postagem?</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Você tem certeza de que deseja excluir esta postagem do feed? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={() => setPostToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  try {
                    await handleDeletePost(postToDelete);
                  } catch (err) {
                    console.error("Erro ao excluir postagem:", err);
                  } finally {
                    setPostToDelete(null);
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
