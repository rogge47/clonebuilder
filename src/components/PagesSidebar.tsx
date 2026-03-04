// ============================================================
// PAGES SIDEBAR
// Lists all user pages, allows switching between them
// Controls: create, delete, and activate pages
// Enforces plan limits before allowing new page creation
// ============================================================

import React from 'react';
import { PageConfig, User } from '../types';
import { canCreatePage, PLAN_LIMITS } from '../store/useStore';

interface PagesSidebarProps {
  pages: PageConfig[];
  activePage: PageConfig | null;
  user: User;
  onSelectPage: (page: PageConfig) => void;
  onNewPage: () => void;
  onDeletePage: (pageId: string) => void;
  onUpgradeRequired: (reason: string) => void;
}

const statusColors: Record<string, string> = {
  active: 'bg-emerald-400',
  inactive: 'bg-slate-500',
  draft: 'bg-amber-400',
};

const statusLabels: Record<string, string> = {
  active: 'Ativa',
  inactive: 'Inativa',
  draft: 'Rascunho',
};

const PagesSidebar: React.FC<PagesSidebarProps> = ({
  pages,
  activePage,
  user,
  onSelectPage,
  onNewPage,
  onDeletePage,
  onUpgradeRequired,
}) => {
  const activeCount = pages.filter(p => p.status === 'active').length;
  const limit = PLAN_LIMITS[user.plan];
  const limitText = limit === Infinity ? '∞' : String(limit);
  const isAtLimit = !canCreatePage(user, pages);

  const handleNewPage = () => {
    if (isAtLimit) {
      // PAYMENT TRIGGER: User has reached their plan limit
      onUpgradeRequired(
        user.plan === 'free'
          ? `Você atingiu o limite de ${limit} página ativa no plano Free. Faça upgrade para criar mais páginas.`
          : `Você atingiu o limite de ${limit} páginas do plano Starter. Faça upgrade para o Agency para páginas ilimitadas.`
      );
      return;
    }
    onNewPage();
  };

  return (
    <aside className="w-full lg:w-64 bg-[#0f1117] border-r border-white/5 flex flex-col h-full">
      {/* User & Plan Badge */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-white font-medium text-sm truncate">{user.name}</div>
            <div className="text-slate-500 text-xs truncate">{user.email}</div>
          </div>
        </div>
        <div className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Plano:</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              user.plan === 'free' ? 'bg-slate-600/50 text-slate-300' :
              user.plan === 'starter' ? 'bg-violet-500/20 text-violet-300' :
              'bg-amber-500/20 text-amber-300'
            }`}>
              {user.plan === 'free' ? 'FREE' : user.plan === 'starter' ? 'STARTER' : 'AGENCY'}
            </span>
          </div>
          <span className="text-xs text-slate-500">
            {activeCount}/{limitText} páginas
          </span>
        </div>

        {/* Usage bar */}
        {limit !== Infinity && (
          <div className="mt-2">
            <div className="w-full bg-white/5 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  isAtLimit ? 'bg-red-500' : activeCount / (limit as number) > 0.8 ? 'bg-amber-500' : 'bg-violet-500'
                }`}
                style={{ width: `${Math.min(100, (activeCount / (limit as number)) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* New Page Button */}
      <div className="p-3 border-b border-white/5">
        <button
          onClick={handleNewPage}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            isAtLimit
              ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-900/30'
          }`}
        >
          {isAtLimit ? (
            <>
              <span>🔒</span>
              Fazer Upgrade
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nova Página
            </>
          )}
        </button>
      </div>

      {/* Pages List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {pages.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-2">📄</div>
            <p className="text-slate-500 text-xs">Nenhuma página criada</p>
            <p className="text-slate-600 text-xs mt-1">Clique em "Nova Página" para começar</p>
          </div>
        ) : (
          pages.map((page, index) => (
            <div
              key={page.id}
              onClick={() => onSelectPage(page)}
              className={`group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                activePage?.id === page.id
                  ? 'bg-violet-500/15 border border-violet-500/30'
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              {/* Page number badge */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                activePage?.id === page.id ? 'bg-violet-500 text-white' : 'bg-white/5 text-slate-500'
              }`}>
                {index + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate">{page.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${statusColors[page.status]}`} />
                  <span className="text-slate-500 text-xs">{statusLabels[page.status]}</span>
                  {page.plan !== 'free' && (
                    <span className="text-violet-400 text-xs ml-1">✦</span>
                  )}
                </div>
              </div>

              {/* Delete button */}
              <button
                onClick={e => {
                  e.stopPropagation();
                  onDeletePage(page.id);
                }}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg bg-red-500/20 hover:bg-red-500/40 flex items-center justify-center text-red-400 transition-all text-xs"
                title="Deletar página"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Bottom link to upgrade */}
      {user.plan === 'free' && (
        <div className="p-3 border-t border-white/5">
          <button
            onClick={() => onUpgradeRequired('Desbloqueie mais recursos com nossos planos pagos.')}
            className="w-full text-center text-xs text-violet-400 hover:text-violet-300 transition-colors py-2"
          >
            ⚡ Ver planos premium
          </button>
        </div>
      )}
    </aside>
  );
};

export default PagesSidebar;
