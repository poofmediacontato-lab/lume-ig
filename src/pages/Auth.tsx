import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Lock, User, ArrowRight } from 'lucide-react';
import lumeLogo from '@/assets/lume-logo.png';
const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { user, signIn, signUp, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupName, setSignupName] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/app');
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha email e senha.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await signIn(loginEmail, loginPassword);
    setIsLoading(false);

    if (error) {
      let message = "Erro ao fazer login.";
      if (error.message.includes('Invalid login credentials')) {
        message = "Email ou senha incorretos.";
      } else if (error.message.includes('Email not confirmed')) {
        message = "Confirme seu email antes de fazer login.";
      }
      toast({
        title: "Erro no login",
        description: message,
        variant: "destructive",
      });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupEmail || !signupPassword || !signupName) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos.",
        variant: "destructive",
      });
      return;
    }

    if (signupPassword.length < 6) {
      toast({
        title: "Senha fraca",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await signUp(signupEmail, signupPassword, signupName);
    setIsLoading(false);

    if (error) {
      let message = "Erro ao criar conta.";
      if (error.message.includes('already registered')) {
        message = "Este email já está cadastrado.";
      }
      toast({
        title: "Erro no cadastro",
        description: message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Conta criada!",
        description: "Bem-vindo ao Lume!",
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0f] p-4">
      {/* Logo and Title */}
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 w-20 h-20 rounded-2xl overflow-hidden shadow-lg shadow-amber-500/20">
          <img src={lumeLogo} alt="Lume" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Lume</h1>
        <p className="text-amber-500 text-sm tracking-widest uppercase">
          Inteligência Gastronômica & Gestão
        </p>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-[#12121a] border border-gray-800 rounded-2xl p-8 shadow-2xl">
        {/* Tab Toggle */}
        <div className="flex bg-[#1a1a24] rounded-full p-1 mb-8 relative">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-3 px-6 rounded-full text-sm font-medium transition-colors duration-200 relative z-10 ${
              activeTab === 'login'
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-3 px-6 rounded-full text-sm font-medium transition-colors duration-200 relative z-10 ${
              activeTab === 'signup'
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Criar Conta
          </button>
          {/* Animated Tab Indicator */}
          <motion.div
            className="absolute top-1 bottom-1 rounded-full bg-[#2a2a36] shadow-md"
            initial={false}
            animate={{
              left: activeTab === 'login' ? '4px' : '50%',
              width: 'calc(50% - 4px)',
            }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30,
            }}
          />
        </div>

        {/* Animated Forms */}
        <AnimatePresence mode="wait">
          {activeTab === 'login' && (
            <motion.form
              key="login"
              onSubmit={handleLogin}
              className="space-y-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">
                  E-mail profissional
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    className="pl-12 h-12 bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-amber-500 focus:ring-amber-500/20"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">
                  Sua senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="pl-12 h-12 bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-amber-500 focus:ring-amber-500/20"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-xl text-base transition-all duration-200 shadow-lg shadow-amber-500/25"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Entrar no Lume
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  className="text-gray-500 text-sm uppercase tracking-wider hover:text-gray-400 transition-colors"
                >
                  Esqueceu sua senha?
                </button>
              </div>
            </motion.form>
          )}

          {activeTab === 'signup' && (
            <motion.form
              key="signup"
              onSubmit={handleSignup}
              className="space-y-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">
                  Nome completo
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="text"
                    placeholder="Seu nome"
                    className="pl-12 h-12 bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-amber-500 focus:ring-amber-500/20"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">
                  E-mail profissional
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="email"
                    placeholder="seu@email.com"
                    className="pl-12 h-12 bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-amber-500 focus:ring-amber-500/20"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-gray-400 uppercase tracking-wider">
                  Sua senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    className="pl-12 h-12 bg-[#1a1a24] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-amber-500 focus:ring-amber-500/20"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-xl text-base transition-all duration-200 shadow-lg shadow-amber-500/25"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Criar minha conta
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center">
        {activeTab === 'login' ? (
          <p className="text-gray-500 text-sm">
            Novo por aqui?{' '}
            <button
              type="button"
              onClick={() => setActiveTab('signup')}
              className="text-amber-500 font-medium hover:text-amber-400 transition-colors"
            >
              Experimente grátis
            </button>
          </p>
        ) : (
          <p className="text-gray-500 text-sm">
            Já tem uma conta?{' '}
            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className="text-amber-500 font-medium hover:text-amber-400 transition-colors"
            >
              Faça login
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Auth;
