// ============================================================
// HOME SCREEN – Welcome landing for CloneBuilder
// Shows two main CTAs: "Clonar Página" and "Páginas Salvas"
// ============================================================

import React from 'react';
import { User, PageConfig } from '../types';
import { PLAN_LIMITS } from '../store/useStore';

interface HomeScreenProps {
  user: User;
  pages: PageConfig[];
  onClonePage: () => void;
  onViewSavedPages: () => void;
  onUpgradeRequired: (reason: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  pages,
  onClonePage,
  onViewSavedPages,
  onUpgradeRequired,
}) => {
  const activeCount = pages.filter(p => p.status === 'active').length;
  const limit = PLAN_LIMITS[user.plan];
  const limitText = limit === Infinity ? '∞' : String(limit);
  const isAtLimit = limit !== Infinity && activeCount >= (limit as number);

  const handleClone = () => {
    if (isAtLimit) {
      onUpgradeRequired(
        user.plan === 'free'
          ? `Você atingiu o limite de ${limit} página ativa no plano Free. Faça upgrade para criar mais páginas.`
          : `Você atingiu o limite de ${limit} páginas do plano Starter. Faça upgrade para o Agency para páginas ilimitadas.`
      );
      return;
    }
    onClonePage();
  };

  const stats = [
    { label: 'Páginas Criadas', value: pages.length, icon: '📄', color: 'violet' },
    { label: 'Páginas Ativas', value: activeCount, icon: '✅', color: 'emerald' },
    { label: 'Limite do Plano', value: limitText, icon: '🎯', color: 'blue' },
  ];

  return (
    <div className="min-h-screen bg-[#080b14] flex flex-col">

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 relative overflow-hidden">

        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-3xl" />
        </div>

        {/* Badge */}
        <div className="relative flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold px-4 py-2 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          CloneBuilder · Plataforma de páginas clonadas
        </div>

        {/* Main heading */}
        <h1 className="relative text-4xl sm:text-5xl lg:text-6xl font-black text-center text-white leading-tight mb-4 max-w-3xl">
          Clone, configure e
          <span className="block bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            publique em segundos
          </span>
        </h1>

        <p className="relative text-slate-400 text-center text-lg max-w-xl mb-10 leading-relaxed">
          Duplique qualquer página de vendas, insira seus links de afiliado e
          publique com seu domínio personalizado em minutos.
        </p>

        {/* Welcome greeting */}
        <div className="relative flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-black text-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Olá, {user.name.split(' ')[0]}! 👋</div>
            <div className="text-slate-500 text-xs">
              Seu link base:&nbsp;
              <span className="text-violet-400 font-mono font-semibold">
                {user.username}.siteraiz.com
              </span>
            </div>
          </div>
          <div className={`ml-2 text-xs font-bold px-2.5 py-1 rounded-full border ${
            user.plan === 'free'
              ? 'bg-slate-700/50 border-slate-600/50 text-slate-300'
              : user.plan === 'starter'
              ? 'bg-violet-500/10 border-violet-500/30 text-violet-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}>
            {user.plan === 'free' ? '🆓 FREE' : user.plan === 'starter' ? '⚡ STARTER' : '🏢 AGENCY'}
          </div>
        </div>

        {/* Main CTAs */}
        <div className="relative flex flex-col sm:flex-row gap-4 w-full max-w-md">
          {/* Clone Page - Primary */}
          <button
            onClick={handleClone}
            className={`flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl font-bold text-white transition-all shadow-2xl group ${
              isAtLimit
                ? 'bg-amber-500/10 border-2 border-amber-500/30 hover:bg-amber-500/20'
                : 'bg-gradient-to-br from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 shadow-violet-900/40 border-2 border-violet-500/30 hover:border-violet-400/50 hover:scale-[1.02]'
            }`}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl transition-transform group-hover:scale-110 ${
              isAtLimit ? 'bg-amber-500/20' : 'bg-white/10'
            }`}>
              {isAtLimit ? '🔒' : '🚀'}
            </div>
            <div>
              <div className="text-lg">{isAtLimit ? 'Limite Atingido' : 'Clonar Página'}</div>
              <div className={`text-xs font-normal mt-1 ${isAtLimit ? 'text-amber-300/80' : 'text-violet-200/80'}`}>
                {isAtLimit
                  ? 'Faça upgrade para continuar'
                  : 'Importar e configurar nova página'}
              </div>
            </div>
          </button>

          {/* Saved Pages - Secondary */}
          <button
            onClick={onViewSavedPages}
            className="flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl font-bold text-white transition-all group bg-white/5 border-2 border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02]"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-3xl transition-transform group-hover:scale-110">
              📋
            </div>
            <div>
              <div className="text-lg">Páginas Salvas</div>
              <div className="text-slate-400 text-xs font-normal mt-1">
                {pages.length === 0 ? 'Nenhuma página ainda' : `${pages.length} página${pages.length !== 1 ? 's' : ''} salva${pages.length !== 1 ? 's' : ''}`}
              </div>
            </div>
            {pages.length > 0 && (
              <span className="absolute top-3 right-3 w-5 h-5 bg-violet-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {pages.length}
              </span>
            )}
          </button>
        </div>

        {/* Stats bar */}
        {pages.length > 0 && (
          <div className="relative grid grid-cols-3 gap-4 mt-10 w-full max-w-md">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className={`text-xl font-black ${
                  stat.color === 'violet' ? 'text-violet-400' :
                  stat.color === 'emerald' ? 'text-emerald-400' : 'text-blue-400'
                }`}>{stat.value}</div>
                <div className="text-slate-500 text-xs mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Feature bullets */}
        <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 mt-12 w-full max-w-2xl">
          {[
            { icon: '🔗', title: 'Links de Afiliado', desc: 'Substitua todos os botões com seus links' },
            { icon: '📊', title: 'Pixel & Analytics', desc: 'Meta Pixel e Google Tag integrados' },
            { icon: '💬', title: 'WhatsApp Flutuante', desc: 'Botão de contato automático na página' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3 bg-white/3 border border-white/5 rounded-xl p-4">
              <span className="text-2xl flex-shrink-0">{f.icon}</span>
              <div>
                <div className="text-white text-sm font-semibold">{f.title}</div>
                <div className="text-slate-500 text-xs mt-0.5">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
