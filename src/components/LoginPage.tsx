import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Mail, 
  Lock, 
  AlertCircle,
  User,
  Calendar,
  Image,
  Sparkles,
  FileText,
  Briefcase,
  CheckCircle,
  Upload,
  Smartphone,
  Chrome,
  Apple,
  Phone
} from 'lucide-react';
import { Member } from '../types';
import { updateMemberProfile, getCredential, saveCredential } from '../lib/dbService';

interface LoginPageProps {
  allMembers: Member[];
  onLoginSuccess: (member: Member) => void;
  onBackToLanding: () => void;
  initialRegisterMode?: boolean;
  initialEmail?: string;
}

export default function LoginPage({ allMembers, onLoginSuccess, onBackToLanding, initialRegisterMode = false, initialEmail = '' }: LoginPageProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(initialRegisterMode);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initial Form States
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');

  // Onboarding States
  const [onboardingStep, setOnboardingStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [regAge, setRegAge] = useState('');
  const [regPhotoDataUrl, setRegPhotoDataUrl] = useState<string>('');
  const [regRole, setRegRole] = useState<'Membro' | 'Líder' | 'Administrador'>('Membro');
  const [regBio, setRegBio] = useState('');
  const [createdUser, setCreatedUser] = useState<Member | null>(null);

  // Keep register mode in sync with parent state trigger
  React.useEffect(() => {
    setIsRegisterMode(initialRegisterMode);
    setOnboardingStep(0);
    setError('');
  }, [initialRegisterMode]);

  React.useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  // Email / Password Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    const emailInput = email.trim().toLowerCase();
    const passwordInput = password.trim();

    // 🌟 MANDATORY OVERRIDE FOR THE requested ADMINISTRATOR CREDENTIALS 🌟
    if (emailInput === 'mayconmonteiro871@gmail.com' && passwordInput === 'Maycon2906m@') {
      try {
        setIsSubmitting(true);
        const existingAdmin = allMembers.find(m => m.email.toLowerCase() === emailInput);
        
        if (existingAdmin) {
          if (existingAdmin.role !== 'Administrador') {
            const updated = { ...existingAdmin, role: 'Administrador' as const };
            await updateMemberProfile(updated);
          }
          await saveCredential(emailInput, passwordInput, existingAdmin.id);
          onLoginSuccess(existingAdmin.role !== 'Administrador' ? { ...existingAdmin, role: 'Administrador' as const } : existingAdmin);
        } else {
          const adminMember: Member = {
            id: 'm_admin_maycon',
            name: 'Maycon Monteiro',
            email: 'mayconmonteiro871@gmail.com',
            photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
            role: 'Administrador',
            bio: 'Administrador Geral do Aplicativo Jovens da Piedade. Gerencia os líderes, edita conteúdos e organiza nossa paróquia.',
            joinedAt: new Date().toISOString(),
            age: 25
          };
          await updateMemberProfile(adminMember);
          await saveCredential(emailInput, passwordInput, adminMember.id);
          onLoginSuccess(adminMember);
        }
      } catch (err) {
        console.error("Erro no login do administrador:", err);
        setError('Erro de conexão com o banco de dados.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Regular Login Mode: Check if account exists
    const found = allMembers.find(m => m.email.toLowerCase() === emailInput);
    if (!found) {
      setError('Essa conta não existe. Por favor, crie uma conta na aba "Criar Conta" acima.');
      return;
    }

    // Check credential from database
    try {
      setIsSubmitting(true);
      const cred = await getCredential(emailInput);
      if (cred) {
        if (cred.password === passwordInput) {
          onLoginSuccess(found);
        } else {
          setError('Senha incorreta. Por favor, tente novamente.');
        }
      } else {
        await saveCredential(emailInput, passwordInput, found.id);
        onLoginSuccess(found);
      }
    } catch (err) {
      console.error("Erro ao verificar credenciais:", err);
      setError('Erro de conexão ao verificar credenciais. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };



  // Initial step of registration: checks email and proceeds to onboarding
  const handleInitialRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regName.trim() || !email.trim() || !password.trim()) {
      setError('Por favor, preencha o Nome, E-mail e Senha.');
      return;
    }

    const emailInput = email.trim().toLowerCase();
    const passwordInput = password.trim();

    if (passwordInput.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    // Check if email already exists in members list or credentials database
    const existing = allMembers.find(m => m.email.toLowerCase() === emailInput);
    try {
      setIsSubmitting(true);
      const existingCred = await getCredential(emailInput);
      if (existing || existingCred) {
        setError('Este e-mail já está cadastrado em nossa comunidade. Mude para a aba de Login.');
        return;
      }

      // No conflict! Proceed to Step 1 (Age)
      setOnboardingStep(1);
    } catch (err) {
      console.error("Erro ao verificar e-mail de registro:", err);
      setError('Erro ao validar dados. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Photo input file from device
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRegPhotoDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Step 1 Submit: Age
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ageValue = parseInt(regAge, 10);
    if (isNaN(ageValue) || ageValue <= 0 || ageValue > 120) {
      setError('Por favor, insira uma idade válida.');
      return;
    }
    setOnboardingStep(2);
  };

  // Step 2 Submit: Photo
  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regPhotoDataUrl) {
      setError('Por favor, carregue uma foto sua para o perfil.');
      return;
    }
    setOnboardingStep(3);
  };

  // Step 3 Submit: Bio and initial function (saves everything to database)
  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setIsSubmitting(true);
      const emailInput = email.trim().toLowerCase();
      const passwordInput = password.trim();
      const ageValue = parseInt(regAge, 10);

      const isMayconEmail = emailInput === 'mayconmonteiro871@gmail.com';
      const newId = `m_user_${Date.now()}`;
      
      const newMember: Member = {
        id: newId,
        name: regName.trim(),
        email: emailInput,
        photoUrl: regPhotoDataUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        role: isMayconEmail ? 'Administrador' : regRole,
        bio: regBio.trim() || `Participante dos Jovens da Piedade. Unidos na fé!`,
        joinedAt: new Date().toISOString(),
        age: ageValue
      };

      // Save credentials in Firestore
      await saveCredential(emailInput, passwordInput, newId);

      // Save Member Profile in Firestore
      await updateMemberProfile(newMember);

      // Store the created member in state so we can pass it to login success in the last step
      setCreatedUser(newMember);
      
      // Go to Step 4 (Thank you screen)
      setOnboardingStep(4);
    } catch (err) {
      console.error("Erro ao finalizar cadastro:", err);
      setError('Erro de conexão ao salvar seu perfil. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishOnboarding = () => {
    if (createdUser) {
      onLoginSuccess(createdUser);
    }
  };

  return (
    <div className="min-h-screen bg-wine-light/20 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      
      {/* BACKGROUND ACCENTS */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-wine/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-gold/5 rounded-full blur-3xl -z-10" />

      {/* BACK TO HOME BUTTON (only on step 0) */}
      {onboardingStep === 0 && (
        <div className="absolute top-6 left-6">
          <button
            id="back-to-home-btn"
            onClick={onBackToLanding}
            className="flex items-center space-x-1.5 text-xs font-black text-slate-500 hover:text-wine transition-colors bg-white border border-wine/10 py-2 px-3.5 rounded-xl shadow-sm cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao Início</span>
          </button>
        </div>
      )}

      <div className="w-full max-w-md bg-white rounded-[2.5rem] border border-wine/10 p-6 sm:p-8 shadow-xl flex flex-col justify-center">
        
        {/* LOGO (for active login/register screens) */}
        {onboardingStep === 0 && (
          <div className="text-center space-y-2 mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl overflow-hidden shadow-lg shadow-wine-light/50 border border-wine/10 bg-white">
              <img 
                src="/src/assets/images/app_logo_1784304269337.jpg" 
                alt="Logo Jovens da Piedade" 
                className="h-full w-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>
            <h2 className="font-display font-black text-slate-800 text-xl tracking-tight">
              Jovens da <span className="text-wine">Piedade</span>
            </h2>
            <p className="text-[10px] font-black uppercase tracking-wider text-gold">
              Paróquia de Nossa Senhora da Piedade
            </p>
          </div>
        )}

        {/* PROGRESS BAR (Shown during onboarding steps 1, 2, 3, 4) */}
        {onboardingStep > 0 && (
          <div className="w-full mb-6 animate-in fade-in duration-200">
            <div className="flex justify-between items-center mb-1.5 text-[10px] font-black text-orange-500 uppercase tracking-wider">
              <span>Progresso do Cadastro</span>
              <span>{onboardingStep === 1 ? '25%' : onboardingStep === 2 ? '50%' : onboardingStep === 3 ? '75%' : '100%'}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-orange-500 rounded-full transition-all duration-300" 
                style={{ width: `${onboardingStep === 1 ? 25 : onboardingStep === 2 ? 50 : onboardingStep === 3 ? 75 : 100}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold flex items-start space-x-2 animate-in slide-in-from-top-1 duration-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 0: INITIAL LOGIN OR REGISTER */}
        {onboardingStep === 0 && (
          <>
            {/* Toggle Modes - Simplified tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setError('');
                }}
                className={`flex-1 text-center py-2 text-xs font-black rounded-lg transition-colors cursor-pointer ${!isRegisterMode ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                🔑 Fazer Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setError('');
                }}
                className={`flex-1 text-center py-2 text-xs font-black rounded-lg transition-colors cursor-pointer ${isRegisterMode ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                ✨ Criar Conta
              </button>
            </div>

            {!isRegisterMode ? (
              /* ==============================================
                 A: LOGIN FORM
                 ============================================== */
              <div className="space-y-4 animate-in fade-in duration-200">
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Endereço de E-mail</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder="exemplo@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-wine/10 bg-wine-light/10 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-wine focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Senha de Acesso</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-wine/10 bg-wine-light/10 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-wine focus:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    id="btn-login-submit"
                    className="w-full rounded-xl bg-wine py-3 text-xs font-black text-white hover:bg-wine-hover transition-all shadow-md shadow-wine-light cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Entrando..." : "Entrar no Aplicativo"}
                  </button>
                </form>
              </div>
            ) : (
              /* ==============================================
                 B: REGISTRATION FORM (Nome, E-mail, Senha Only)
                 ============================================== */
              <div className="space-y-4 animate-in fade-in duration-200">
                <form onSubmit={handleInitialRegisterSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Nome Completo *</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Seu nome completo"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full rounded-xl border border-amber-100 bg-amber-50/10 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-orange-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">E-mail *</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder="exemplo@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-amber-100 bg-amber-50/10 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-orange-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Senha de Acesso *</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-amber-100 bg-amber-50/10 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-orange-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-orange-500 py-3 text-xs font-black text-white hover:bg-orange-600 transition-all shadow-md shadow-orange-100 cursor-pointer disabled:opacity-50"
                  >
                    Próximo Passo ✨
                  </button>
                </form>
              </div>
            )}
          </>
        )}

        {/* ONBOARDING STEP 1: AGE */}
        {onboardingStep === 1 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div className="text-center space-y-1">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Calendar className="h-5 w-5" />
              </span>
              <h3 className="font-display font-black text-slate-800 text-lg">
                Olá <span className="text-orange-500">{regName}</span>, qual a sua idade?
              </h3>
              <p className="text-[10px] font-bold text-slate-400">
                Queremos te conhecer melhor e organizar nossa paróquia.
              </p>
            </div>

            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Sua Idade *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  placeholder="Ex: 18"
                  value={regAge}
                  onChange={(e) => setRegAge(e.target.value)}
                  className="w-full rounded-xl border border-amber-100 bg-amber-50/10 px-4 py-2.5 text-center text-sm font-bold outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(0)}
                  className="flex-1 rounded-xl border border-amber-100 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-500 py-2.5 text-xs font-black text-white hover:bg-orange-600 shadow-md shadow-orange-100 cursor-pointer"
                >
                  Avançar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ONBOARDING STEP 2: PHOTO */}
        {onboardingStep === 2 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div className="text-center space-y-1">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Image className="h-5 w-5" />
              </span>
              <h3 className="font-display font-black text-slate-800 text-lg">
                <span className="text-orange-500">{regName}</span>, coloque uma foto de usuário
              </h3>
              <p className="text-[10px] font-bold text-slate-400">
                Adicione uma foto do seu dispositivo para que todos possam te reconhecer!
              </p>
            </div>

            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="flex flex-col items-center justify-center space-y-3">
                {regPhotoDataUrl ? (
                  <div className="relative h-28 w-28 rounded-full overflow-hidden ring-4 ring-orange-100 shadow-md">
                    <img src={regPhotoDataUrl} alt="Visualização do perfil" className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="h-28 w-28 rounded-full bg-slate-100 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 text-slate-400">
                    <Upload className="h-8 w-8 text-slate-300" />
                    <span className="text-[9px] font-black uppercase tracking-wider mt-1">Sem Foto</span>
                  </div>
                )}

                <label className="inline-flex items-center space-x-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-black text-white hover:bg-slate-800 transition-colors cursor-pointer shadow-sm">
                  <Upload className="h-4 w-4" />
                  <span>Escolher Imagem do Meu Arquivo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(1)}
                  className="flex-1 rounded-xl border border-amber-100 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-orange-500 py-2.5 text-xs font-black text-white hover:bg-orange-600 shadow-md shadow-orange-100 cursor-pointer"
                >
                  Avançar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ONBOARDING STEP 3: BIO & ROLE */}
        {onboardingStep === 3 && (
          <div className="space-y-4 animate-in slide-in-from-right duration-300">
            <div className="text-center space-y-1">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Briefcase className="h-5 w-5" />
              </span>
              <h3 className="font-display font-black text-slate-800 text-lg">
                <span className="text-orange-500">{regName}</span>, crie uma bio e qual a sua função inicial?
              </h3>
              <p className="text-[10px] font-bold text-slate-400">
                Diga sua biografia e qual papel deseja exercer na comunidade.
              </p>
            </div>

            <form onSubmit={handleStep3Submit} className="space-y-4">
              {/* Bio */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Biografia / Apresentação *</label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    rows={3}
                    required
                    placeholder="Conte-nos sobre você, sua caminhada na fé ou por que está entrando no grupo..."
                    value={regBio}
                    onChange={(e) => setRegBio(e.target.value)}
                    className="w-full rounded-xl border border-amber-100 bg-amber-50/10 pl-10 pr-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white resize-none"
                  />
                </div>
              </div>

              {/* Function/Role select */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">Função Inicial desejada *</label>
                <div className="relative">
                  <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as any)}
                    className="w-full rounded-xl border border-amber-100 bg-amber-50/10 pl-10 pr-4 py-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white cursor-pointer appearance-none"
                  >
                    <option value="Membro">Participante (Membro)</option>
                    <option value="Líder">Líder de Grupo de Música/Estudo</option>
                  </select>
                </div>
                <p className="text-[9px] text-slate-400 font-bold mt-1">Os administradores do sistema podem mudar sua função e te promover a Líder quando necessário.</p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOnboardingStep(2)}
                  className="flex-1 rounded-xl border border-amber-100 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl bg-orange-500 py-2.5 text-xs font-black text-white hover:bg-orange-600 shadow-md shadow-orange-100 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Cadastrando..." : "Confirmar e Criar Conta"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ONBOARDING STEP 4: THANK YOU / FINISH */}
        {onboardingStep === 4 && (
          <div className="space-y-5 animate-in zoom-in-95 duration-300 text-center">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-500 mb-2">
              <CheckCircle className="h-10 w-10 animate-bounce" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-display font-black text-slate-800 text-xl">
                Obrigado pelo cadastro, <span className="text-orange-500">{regName}</span>!
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                Sua conta de membro da nossa paróquia foi configurada com total sucesso! Estamos imensamente felizes por tê-lo conosco na nossa jornada de fé e amizade.
              </p>
            </div>

            <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100 text-left space-y-1.5 max-w-sm mx-auto">
              <p className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Seu Perfil Cadastrado:</p>
              <div className="flex items-center space-x-3">
                <img src={regPhotoDataUrl} alt={regName} className="h-10 w-10 rounded-full object-cover ring-2 ring-orange-200" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{regName}</h4>
                  <p className="text-[9px] text-orange-500 font-bold">{regRole} • {regAge} anos</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFinishOnboarding}
              className="w-full rounded-xl bg-orange-500 py-3 text-xs font-black text-white hover:bg-orange-600 transition-all shadow-md shadow-orange-100 cursor-pointer"
            >
              Entrar no Aplicativo ⛪
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
