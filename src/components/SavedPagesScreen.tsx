// ============================================================
// SAVED PAGES SCREEN – Shows all user's saved pages
// Allows: edit, delete, preview link, status toggle
// ============================================================

import React, { useState } from 'react';
import { PageConfig, User } from '../types';
import { PLAN_LIMITS } from '../store/useStore';

interface SavedPagesScreenProps {
  user: User;
  pages: PageConfig[];
  onEditPage: (page: PageConfig) => void;
  onDeletePage: (pageId: string) => void;
  onNewPage: () => void;
  onBack: () => void;
  onUpgradeRequired: (reason: string) => void;
}

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  active: { label: 'Ativa', dot: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  inactive: { label: 'Inativa', dot: 'bg-slate-500', badge: 'bg-slate-700/50 text-slate-400 border-slate-600/20' },
  draft: { label: 'Rascunho', dot: 'bg-amber-400', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
};

const SavedPagesScreen: React.FC<SavedPagesScreenProps> = ({
  user,
  pages,
  onEditPage,
  onDeletePage,
  onNewPage,
  onBack,
  onUpgradeRequired,
}) => {
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const limit = PLAN_LIMITS[user.plan];
  const isAtLimit = limit !== Infinity && pages.filter(p => p.status === 'active').length >= (limit as number);
  const filtered = pages.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleNewPage = () => {
    if (isAtLimit) {
      onUpgradeRequired(
        user.plan === 'free'
          ? `Limite de ${limit} página no plano Free. Faça upgrade!`
          : `Limite de ${limit} páginas no plano Starter. Upgrade para Agency!`
      );
      return;
    }
    onNewPage();
  };

  const handleDelete = (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = (id: string) => {
    onDeletePage(id);
    setDeleteConfirm(null);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      {/* Header */}
      <div className="sticky top-14 z-20 bg-[#080b14]/95 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              ←
            </button>
            <div>
              <h2 className="text-white font-bold text-lg leading-none">Páginas Salvas</h2>
              <p className="text-slate-500 text-xs mt-0.5">
                {pages.length} página{pages.length !== 1 ? 's' : ''} ·&nbsp;
                {pages.filter(p => p.status === 'active').length}/{limit === Infinity ? '∞' : limit} ativas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:ml-auto w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-56">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar páginas..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            {/* New page button */}
            <button
              onClick={handleNewPage}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                isAtLimit
                  ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                  : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-900/30'
              }`}
            >
              {isAtLimit ? '🔒 Upgrade' : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Nova Página
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {pages.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-5xl mb-6">
              📄
            </div>
            <h3 className="text-white font-bold text-xl mb-2">Nenhuma página ainda</h3>
            <p className="text-slate-500 text-sm max-w-xs mb-8">
              Você ainda não clonou nenhuma página. Comece agora clicando em "Clonar Página".
            </p>
            <button
              onClick={handleNewPage}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-violet-900/30"
            >
              🚀 Clonar Primeira Página
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            Nenhuma página encontrada para "<span className="text-slate-300">{search}</span>"
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((page, index) => {
              const sc = statusConfig[page.status];
              const pageUrl = `${user.username}.siteraiz.com/${page.slug}`;
              const isDeleting = deleteConfirm === page.id;

              return (
                <div
                  key={page.id}
                  className="group relative bg-[#0f1117] border border-white/8 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all hover:shadow-xl hover:shadow-violet-900/20"
                >
                  {/* Top color bar */}
                  <div className={`h-1 w-full ${
                    page.status === 'active' ? 'bg-gradient-to-r from-violet-500 to-purple-500' :
                    page.status === 'draft' ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                    'bg-white/10'
                  }`} />

                  <div className="p-5">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 font-black text-sm flex-shrink-0">
                          {index + 1}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-white font-semibold text-sm truncate">{page.name}</h3>
                          <div className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border mt-1 ${sc.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                            {sc.label}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* URL */}
                    <div className="bg-white/5 border border-white/8 rounded-xl px-3 py-2.5 mb-4">
                      <div className="flex items-center gap-2">
                        <svg className="w-3 h-3 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        <span className="text-violet-400 font-mono text-xs truncate">{pageUrl}</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(`https://${pageUrl}`)}
                          className="flex-shrink-0 text-slate-600 hover:text-violet-400 transition-colors ml-auto"
                          title="Copiar link"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Integrations badges */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {(page.detectedLinks?.some(l => l.affiliateReplacement) || page.affiliateLinks.globalLink) && (
                        <span className="text-xs bg-violet-500/10 border border-violet-500/20 text-violet-400 px-2 py-0.5 rounded-full">
                          🔗 {page.detectedLinks?.filter(l => l.affiliateReplacement).length || 0} links
                        </span>
                      )}
                      {page.integrations.metaPixel && (
                        <span className="text-xs bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">📊 Pixel</span>
                      )}
                      {page.integrations.googleTag && (
                        <span className="text-xs bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-full">📈 GTM</span>
                      )}
                      {page.integrations.whatsappNumber && (
                        <span className="text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">💬 WA</span>
                      )}
                      {!page.detectedLinks?.some(l => l.affiliateReplacement) && !page.affiliateLinks.globalLink && !page.integrations.metaPixel && !page.integrations.googleTag && !page.integrations.whatsappNumber && (
                        <span className="text-xs text-slate-600">Sem integrações</span>
                      )}
                    </div>

                    {/* Date */}
                    <div className="text-slate-600 text-xs mb-4">
                      Atualizada em {formatDate(page.updatedAt)}
                    </div>

                    {/* Actions */}
                    {isDeleting ? (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                        <p className="text-red-400 text-xs mb-3">Tem certeza? Esta ação não pode ser desfeita.</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="flex-1 py-2 text-xs border border-white/10 text-slate-400 rounded-lg hover:bg-white/5 transition-colors"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => confirmDelete(page.id)}
                            className="flex-1 py-2 text-xs bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors font-semibold"
                          >
                            Deletar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => onEditPage(page)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-semibold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all shadow-sm"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(page.id)}
                          className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-colors text-xs"
                          title="Deletar página"
                        >
                          🗑
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedPagesScreen;
