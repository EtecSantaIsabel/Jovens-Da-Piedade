import React from 'react';
import { 
  Sparkles, 
  Music, 
  MessageSquare, 
  Calendar, 
  Users, 
  ArrowRight,
  BookOpen,
  HeartHandshake,
  ChevronRight,
  ShieldAlert,
  Play,
  Heart,
  Award,
  BookMarked
} from 'lucide-react';

import { Post } from '../types';

interface LandingPageProps {
  onEnterApp: () => void;
  onGoToLogin: () => void;
  onGoToRegister: () => void;
  posts?: Post[];
}

export default function LandingPage({ onEnterApp, onGoToLogin, onGoToRegister, posts = [] }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 selection:bg-wine selection:text-white flex flex-col relative overflow-hidden">
      
      {/* Dynamic Glowing Ambient Overlays */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[20%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] rounded-full bg-gradient-to-br from-wine/50 to-transparent blur-[120px] sm:blur-[180px]" />
        <div className="absolute top-[10%] right-[10%] w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] rounded-full bg-gradient-to-br from-gold/30 to-transparent blur-[100px] sm:blur-[150px]" />
      </div>

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* 1. Header */}
      <header className="sticky top-0 z-40 w-full border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl overflow-hidden shadow-2xl ring-2 ring-wine/30 bg-neutral-900">
              <img 
                src="/src/assets/images/app_logo_1784304269337.jpg" 
                alt="Logo Jovens da Piedade" 
                className="h-full w-full object-cover scale-102" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="font-display text-sm font-black tracking-tight text-white leading-none">
                Jovens da <span className="text-wine-light">Piedade</span>
              </h1>
              <p className="text-[8px] font-black uppercase tracking-widest text-gold mt-1 leading-none">
                Paróquia da Piedade
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onGoToLogin}
              className="text-xs font-black text-neutral-400 hover:text-white transition-colors cursor-pointer px-2.5 py-1.5"
            >
              Fazer Login
            </button>
            <button
              onClick={onGoToRegister}
              className="rounded-xl bg-wine hover:bg-wine-hover px-4 py-2 text-xs font-black text-white shadow-lg shadow-wine-light/30 active:scale-95 transition-all cursor-pointer"
            >
              Criar Conta
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section (Beautiful spiritual layout, optimized for cellphones) */}
      <section className="relative pt-10 pb-16 lg:pt-20 lg:pb-28 flex-1 flex flex-col justify-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            
            {/* Hero text content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.05] uppercase">
                Lugar de união, <br />
                <span className="bg-gradient-to-r from-wine-light via-rose-400 to-gold bg-clip-text text-transparent">música e santidade!</span>
              </h1>

              <p className="max-w-xl text-xs sm:text-sm text-neutral-400 leading-relaxed font-semibold">
                Seja bem-vindo ao blog oficial dos Jovens da Piedade! Este é um espaço de partilha e de conexão que une pessoas de diversos locais e paróquias para compartilhar testemunhos, novidades, reflexões e momentos de nossa juventude.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto pt-2">
                <button
                  onClick={onGoToRegister}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-2xl bg-wine hover:bg-wine-hover px-7 py-4 text-xs font-black text-white shadow-xl shadow-wine-light/25 active:scale-97 hover:scale-103 transition-all cursor-pointer"
                >
                  <span>ENTRAR AGORA</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={onGoToLogin}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-2xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-900 px-7 py-4 text-xs font-black text-neutral-200 transition-all active:scale-97 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 text-wine-light fill-wine-light" />
                  <span>JÁ TENHO UMA CONTA</span>
                </button>
              </div>
            </div>

            {/* Hero Graphic Element - A beautiful interactive preview of our blog feed */}
            <div className="lg:col-span-5 flex justify-center w-full">
              <div className="relative w-full max-w-[320px] sm:max-w-[360px] rounded-[2.5rem] p-5 bg-neutral-900/40 border border-neutral-800 backdrop-blur-sm shadow-2xl flex flex-col space-y-4 overflow-hidden group">
                
                {/* Background lighting */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-wine/20 blur-[60px] pointer-events-none" />

                <div className="flex items-center justify-between border-b border-neutral-800/80 pb-3 relative z-10">
                  <span className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-1" />
                    Feed Recente
                  </span>
                  <span className="text-[9px] text-neutral-500 font-mono">blog.piedade</span>
                </div>

                {/* Dynamic/Fallback Blog Posts */}
                {posts && posts.length > 0 ? (
                  posts.slice(0, 2).map((p, idx) => {
                    const initials = p.authorName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                    return (
                      <div 
                        key={p.id} 
                        className={`p-3.5 rounded-2xl bg-neutral-950/80 border border-neutral-800/80 relative z-10 space-y-2 hover:border-wine/40 transition-all duration-300 ${idx === 1 ? 'opacity-80' : ''}`}
                      >
                        <div className="flex items-center space-x-2">
                          {p.authorPhoto ? (
                            <img 
                              src={p.authorPhoto} 
                              alt={p.authorName} 
                              className="w-7 h-7 rounded-full object-cover ring-1 ring-wine/20" 
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-wine/30 flex items-center justify-center text-[10px] font-black text-wine-light">
                              {initials}
                            </div>
                          )}
                          <div>
                            <h4 className="text-[10px] font-bold text-white truncate max-w-[130px]">{p.authorName}</h4>
                            <p className="text-[8px] text-neutral-500">
                              {new Date(p.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} • {p.category}
                            </p>
                          </div>
                        </div>
                        <p className="text-[10px] text-neutral-300 font-semibold leading-relaxed line-clamp-2">
                          "{p.title}" — {p.content}
                        </p>
                        <div className="flex items-center space-x-3 pt-1 text-neutral-500 text-[9px] font-bold">
                          <span className="flex items-center space-x-1 text-rose-500">
                            <Heart className="h-3 w-3 fill-rose-500/20 text-rose-500" /> 
                            <span>{p.likedBy?.length || 0}</span>
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  /* Elegant theological default call to action */
                  <div className="p-5 rounded-2xl bg-neutral-950/80 border border-neutral-800/80 relative z-10 text-center space-y-3.5 my-auto py-8">
                    <span className="text-3xl block">⛪</span>
                    <h4 className="text-xs font-black text-white uppercase tracking-wider text-gold">Espaço da Juventude</h4>
                    <p className="text-[10px] text-neutral-400 leading-relaxed font-semibold">
                      O ponto de encontro digital para os Jovens da Piedade de todas as comunidades e paróquias se reunirem.
                    </p>
                  </div>
                )}

                <div className="text-center pt-2 relative z-10">
                  <p className="text-[9px] font-bold text-neutral-500">
                    Clique em Entrar Agora para ver todas as postagens
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Core Features Section */}
      <section className="bg-neutral-950 py-14 sm:py-20 border-y border-neutral-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              Acesso Rápido de Qualquer Celular
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-400 font-semibold leading-relaxed">
              Descubra os pilares de nossa comunidade reunidos em uma experiência intuitiva e leve.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            
            {/* Feature 1 */}
            <div className="rounded-3xl border border-neutral-900 bg-neutral-900/30 p-5 hover:border-neutral-800 transition-all space-y-4">
              <div className="h-10 w-10 rounded-2xl bg-wine/20 border border-wine/30 flex items-center justify-center">
                <Music className="h-5 w-5 text-wine-light" />
              </div>
              <h3 className="font-display font-black text-white text-xs uppercase tracking-wider">Grupos & Canetinhas 🖍️</h3>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-semibold">
                Quadro de avisos inovador em estilo de marca-texto. Veja recados importantes, links, vídeos de ensaios e entre no WhatsApp oficial.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-3xl border border-neutral-900 bg-neutral-900/30 p-5 hover:border-neutral-800 transition-all space-y-4">
              <div className="h-10 w-10 rounded-2xl bg-wine/20 border border-wine/30 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-wine-light" />
              </div>
              <h3 className="font-display font-black text-white text-xs uppercase tracking-wider">Mídia Interativa 📝</h3>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-semibold">
                Seu feed em formato de grade social premium com suporte a fotos e vídeos de reuniões pastorais e testemunhos edificantes.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-3xl border border-neutral-900 bg-neutral-900/30 p-5 hover:border-neutral-800 transition-all space-y-4">
              <div className="h-10 w-10 rounded-2xl bg-wine/20 border border-wine/30 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-wine-light" />
              </div>
              <h3 className="font-display font-black text-white text-xs uppercase tracking-wider">Eventos & RSVP 📅</h3>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-semibold">
                Confirme presença em missas de jovens, retiros espirituais e festividades. Mantenha as notificações ativas em tempo real.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-3xl border border-neutral-900 bg-neutral-900/30 p-5 hover:border-neutral-800 transition-all space-y-4">
              <div className="h-10 w-10 rounded-2xl bg-wine/20 border border-wine/30 flex items-center justify-center">
                <Users className="h-5 w-5 text-wine-light" />
              </div>
              <h3 className="font-display font-black text-white text-xs uppercase tracking-wider">Moderação Ativa 🛡️</h3>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-semibold">
                Nossos administradores e líderes paroquiais moderam ativamente as publicações para garantir um espaço seguro, fraterno e edificante.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. Roles Breakdown */}
      <section className="py-14 sm:py-20 bg-neutral-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            
            {/* Roles list */}
            <div className="lg:col-span-5 flex justify-center order-last lg:order-first">
              <div className="space-y-3 w-full max-w-sm p-6 bg-neutral-900/40 border border-neutral-800 rounded-3xl backdrop-blur-sm">
                <h4 className="font-display font-black text-xs uppercase tracking-widest text-gold mb-2">Estrutura de Liderança</h4>
                
                <div className="space-y-2.5">
                  <div className="flex items-center space-x-3 p-3 rounded-2xl bg-red-950/20 border border-red-900/40">
                    <span className="text-[9px] font-black uppercase bg-red-700 text-white px-2 py-0.5 rounded-md">Administrador</span>
                    <span className="text-[9px] text-neutral-400 font-bold">Modera as postagens do blog, gerencia membros e publica recados oficiais.</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-2xl bg-amber-950/20 border border-amber-900/40">
                    <span className="text-[9px] font-black uppercase bg-amber-600 text-white px-2 py-0.5 rounded-md">Líder</span>
                    <span className="text-[9px] text-neutral-400 font-bold">Publica recados, compartilha novidades e interage com a juventude.</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-2xl bg-neutral-800/40 border border-neutral-800">
                    <span className="text-[9px] font-black uppercase bg-neutral-600 text-white px-2 py-0.5 rounded-md">Membro</span>
                    <span className="text-[9px] text-neutral-400 font-bold">Interage no blog, publica testemunhos, confirma presença em eventos e vê recados.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Explanatory text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
                Segurança e Transparência
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 font-semibold leading-relaxed">
                Queremos que nossa paróquia caminhe unida. Ao criar sua conta com seu e-mail e número de telefone, você entra em um ambiente seguro, livre de spams e focado no crescimento espiritual de nossa comunidade de jovens.
              </p>
              <div>
                <button
                  onClick={onGoToRegister}
                  className="inline-flex items-center space-x-2 rounded-2xl bg-wine hover:bg-wine-hover px-6 py-3.5 text-xs font-black text-white shadow-lg shadow-wine-light/20 hover:scale-103 transition-all cursor-pointer"
                >
                  <span>CRIAR CONTA DE MEMBRO GRÁTIS</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Footer */}
      <footer className="mt-auto bg-neutral-950 border-t border-neutral-900 py-10 text-center text-[10px] text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold text-neutral-300">⛪ Jovens da Piedade — Paróquia da Piedade</p>
          <p className="text-neutral-500 max-w-sm mx-auto leading-relaxed">"Sendo um corpo unido pela fé, servindo à nossa comunidade com alegria e cultivando talentos."</p>
          <div className="h-px bg-neutral-900 w-20 mx-auto my-3" />
          <p className="text-[9px] text-neutral-600">Alimentado por Firebase Firestore • Todos os direitos reservados</p>
        </div>
      </footer>

    </div>
  );
}
