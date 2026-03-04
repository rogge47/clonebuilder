// ============================================================
// CLONEBUILDER – CONFIGURAÇÃO DE PÁGINA
// Main App Component
//
// FLOW:
//   'home'        → Welcome screen
//   'cloner'      → ClonerWizard (step 1: paste URL, step 2: replace links)
//   'editor'      → Full page config editor (integrations + HTML preview)
//   'saved-pages' → Grid of all saved pages
//
// LIMIT LOGIC:
//   Free:    1 active page max, pixel/google only on first page
//   Starter: 30 pages, full tracking
//   Agency:  unlimited pages, full tracking
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import AffiliateSection from './components/AffiliateSection';
import IntegrationsSection from './components/IntegrationsSection';
import HtmlEditor from './components/HtmlEditor';
import PaymentModal from './components/PaymentModal';
import HomeScreen from './components/HomeScreen';
import SavedPagesScreen from './components/SavedPagesScreen';
import ClonerWizard from './components/ClonerWizard';
import {
  loadPages,
  savePages,
  loadUser,
  saveUser,
  canCreatePage,
  PLAN_LIMITS,
} from './store/useStore';
import { PageConfig, User, Plan, AppView } from './types';

export default function App() {
  const [user, setUser] = useState<User>(loadUser);
  const [pages, setPages] = useState<PageConfig[]>(loadPages);
  const [activePage, setActivePage] = useState<PageConfig | null>(null);
  const [view, setView] = useState<AppView>('home');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentReason, setPaymentReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showClonerWizard, setShowClonerWizard] = useState(false);
  const [activeTab, setActiveTab] = useState<'affiliate' | 'integrations'>('affiliate');

  // Persist to localStorage
  useEffect(() => { savePages(pages); }, [pages]);
  useEffect(() => { saveUser(user); }, [user]);

  // ── NAVIGATION ──────────────────────────────────────────
  const goHome = () => { setView('home'); setActivePage(null); };
  const goSavedPages = () => setView('saved-pages');
  const goEditor = (page: PageConfig) => {
    setActivePage(page);
    setView('editor');
    setActiveTab('affiliate');
  };

  // ── OPEN CLONER WIZARD ───────────────────────────────────
  const handleNewPage = () => {
    if (!canCreatePage(user, pages)) {
      handleUpgradeRequired(
        user.plan === 'free'
          ? `Você atingiu o limite de ${PLAN_LIMITS[user.plan]} página ativa no plano Free. Faça upgrade para criar mais páginas.`
          : `Você atingiu o limite de ${PLAN_LIMITS[user.plan]} páginas do plano Starter. Faça upgrade para o Agency.`
      );
      return;
    }
    setShowClonerWizard(true);
  };

  // ── WIZARD COMPLETE → open editor with generated page ───
  const handleWizardComplete = (newPage: PageConfig) => {
    const updated = [...pages, newPage];
    setPages(updated);
    setShowClonerWizard(false);
    goEditor(newPage);
  };

  // ── DELETE PAGE ──────────────────────────────────────────
  const handleDeletePage = (pageId: string) => {
    const updated = pages.filter(p => p.id !== pageId);
    setPages(updated);
    if (activePage?.id === pageId) {
      setActivePage(null);
      setView('saved-pages');
    }
  };

  // ── UPDATE ACTIVE PAGE ───────────────────────────────────
  const updateActivePage = useCallback((updates: Partial<PageConfig>) => {
    if (!activePage) return;
    const updated = { ...activePage, ...updates, updatedAt: new Date().toISOString() };
    setActivePage(updated);
    setPages(prev => prev.map(p => p.id === activePage.id ? updated : p));
  }, [activePage]);

  // ── SAVE PAGE ────────────────────────────────────────────
  // Production: replace with fetch('/api/pages/{id}', { method: 'PUT', body: JSON.stringify(activePage) })
  const handleSave = async () => {
    if (!activePage) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 900));
    updateActivePage({ status: 'active' });
    setSaveSuccess(true);
    setIsSaving(false);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  // ── PAYMENT TRIGGER ──────────────────────────────────────
  const handleUpgradeRequired = (reason: string) => {
    setPaymentReason(reason);
    setShowPaymentModal(true);
  };

  // ── PLAN UPGRADE ─────────────────────────────────────────
  // Production: verify Stripe webhook before upgrading
  const handlePlanSelect = (plan: Plan) => {
    setUser(u => ({ ...u, plan }));
    setShowPaymentModal(false);
  };

  const pageIndex = activePage ? pages.findIndex(p => p.id === activePage.id) : 0;

  // ── SHARED NAVBAR ─────────────────────────────────────────
  const renderNavbar = () => (
    <header className="h-14 border-b border-white/5 bg-[#0f1117]/95 backdrop-blur-xl flex items-center px-4 gap-3 sticky top-0 z-40">
      {/* Logo */}
      <button onClick={goHome} className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-900/50 flex-shrink-0">
          <span className="text-white text-xs font-black">CB</span>
        </div>
        <span className="font-bold text-white text-sm hidden sm:block">CloneBuilder</span>
      </button>

      {/* Breadcrumb */}
      {view !== 'home' && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-700">/</span>
          {view === 'saved-pages' && <span className="text-slate-400">Páginas Salvas</span>}
          {view === 'editor' && activePage && (
            <>
              <button onClick={goSavedPages} className="text-slate-500 hover:text-slate-300 transition-colors hidden sm:block">
                Páginas
              </button>
              <span className="text-slate-700 hidden sm:block">/</span>
              <span className="text-slate-300 font-medium truncate max-w-[120px] sm:max-w-[200px]">{activePage.name}</span>
              <span className={`hidden sm:inline text-xs px-2 py-0.5 rounded-full border ${
                activePage.status === 'active'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-slate-700/50 text-slate-500 border-slate-600/20'
              }`}>
                {activePage.status === 'active' ? '● Ativa' : '○ Rascunho'}
              </span>
            </>
          )}
        </div>
      )}

      <div className="ml-auto flex items-center gap-2.5">
        {view !== 'saved-pages' && (
          <button
            onClick={goSavedPages}
            className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 hover:text-white border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-xl transition-all"
          >
            📋 Páginas Salvas
            {pages.length > 0 && (
              <span className="w-4 h-4 bg-violet-500/30 text-violet-300 text-[10px] rounded-full flex items-center justify-center font-bold">
                {pages.length}
              </span>
            )}
          </button>
        )}

        {/* Plan badge */}
        <button
          onClick={() => handleUpgradeRequired('Veja nossos planos e aproveite mais recursos!')}
          className={`hidden sm:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
            user.plan === 'free'
              ? 'bg-slate-700/50 border-slate-600/50 text-slate-300 hover:border-violet-500/50 hover:text-violet-300'
              : user.plan === 'starter'
              ? 'bg-violet-500/10 border-violet-500/30 text-violet-300 hover:bg-violet-500/20'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
          }`}
        >
          {user.plan === 'free' ? '🆓 FREE' : user.plan === 'starter' ? '⚡ STARTER' : '🏢 AGENCY'}
        </button>

        {/* Save button – only in editor (top bar) */}
        {view === 'editor' && activePage && (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-semibold transition-all ${
              saveSuccess
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-900/30'
            }`}
          >
            {isSaving ? (
              <>
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Salvando...
              </>
            ) : saveSuccess ? '✓ Salvo!' : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Salvar
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );

  // ── HOME VIEW ────────────────────────────────────────────
  if (view === 'home') {
    return (
      <div className="min-h-screen bg-[#080b14] text-white" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        {renderNavbar()}
        <HomeScreen
          user={user}
          pages={pages}
          onClonePage={handleNewPage}
          onViewSavedPages={goSavedPages}
          onUpgradeRequired={handleUpgradeRequired}
        />
        {showClonerWizard && (
          <ClonerWizard
            user={user}
            pagesCount={pages.length}
            onComplete={handleWizardComplete}
            onCancel={() => setShowClonerWizard(false)}
          />
        )}
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onSelectPlan={handlePlanSelect}
          currentPlan={user.plan}
          triggerReason={paymentReason}
        />
        <DemoPlanSwitcher user={user} setUser={setUser} />
      </div>
    );
  }

  // ── SAVED PAGES VIEW ─────────────────────────────────────
  if (view === 'saved-pages') {
    return (
      <div className="min-h-screen bg-[#080b14] text-white" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        {renderNavbar()}
        <SavedPagesScreen
          user={user}
          pages={pages}
          onEditPage={goEditor}
          onDeletePage={handleDeletePage}
          onNewPage={handleNewPage}
          onBack={goHome}
          onUpgradeRequired={handleUpgradeRequired}
        />
        {showClonerWizard && (
          <ClonerWizard
            user={user}
            pagesCount={pages.length}
            onComplete={handleWizardComplete}
            onCancel={() => setShowClonerWizard(false)}
          />
        )}
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onSelectPlan={handlePlanSelect}
          currentPlan={user.plan}
          triggerReason={paymentReason}
        />
        <DemoPlanSwitcher user={user} setUser={setUser} />
      </div>
    );
  }

  // ── EDITOR VIEW ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#080b14] text-white flex flex-col" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {renderNavbar()}

      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 3.5rem)' }}>

        {/* ── LEFT CONFIG PANEL ─────────────────────────── */}
        <div className="w-full lg:w-[400px] flex-shrink-0 border-r border-white/5 flex flex-col overflow-hidden bg-[#0d1019]">

          {activePage ? (
            <>
              {/* Page URL banner */}
              <div className="px-4 py-3 border-b border-white/5 bg-[#0f1117]">
                <div className="flex items-center gap-2 bg-white/4 border border-white/8 rounded-xl px-3 py-2.5">
                  <svg className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="text-violet-400 font-mono text-xs truncate flex-1">
                    {user.username}.siteraiz.com/{activePage.slug}
                  </span>
                  <button
                    onClick={() => navigator.clipboard.writeText(activePage.outputUrl || `https://${user.username}.siteraiz.com/${activePage.slug}`)}
                    className="text-slate-600 hover:text-violet-400 transition-colors flex-shrink-0"
                    title="Copiar URL"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-white/5 bg-[#0f1117]">
                <button
                  onClick={() => setActiveTab('affiliate')}
                  className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 ${
                    activeTab === 'affiliate'
                      ? 'text-violet-400 border-violet-500 bg-violet-500/5'
                      : 'text-slate-500 border-transparent hover:text-slate-300'
                  }`}
                >
                  🔗 Links de Afiliado
                </button>
                <button
                  onClick={() => setActiveTab('integrations')}
                  className={`flex-1 py-3 text-xs font-semibold transition-all border-b-2 ${
                    activeTab === 'integrations'
                      ? 'text-blue-400 border-blue-500 bg-blue-500/5'
                      : 'text-slate-500 border-transparent hover:text-slate-300'
                  }`}
                >
                  ⚙️ Integrações
                </button>
              </div>

              {/* Config content (scrollable) */}
              <div className="flex-1 overflow-y-auto p-4">
                {activeTab === 'affiliate' ? (
                  <AffiliateSection
                    links={activePage.affiliateLinks}
                    detectedLinks={activePage.detectedLinks}
                    producerUrl={activePage.producerUrl}
                    outputUrl={activePage.outputUrl || `https://${user.username}.siteraiz.com/${activePage.slug}`}
                    onChange={affiliateLinks => updateActivePage({ affiliateLinks })}
                    onDetectedLinksChange={detectedLinks => updateActivePage({ detectedLinks })}
                    previewHtml={activePage.htmlContent ?? ''}
                    onHtmlChange={html => updateActivePage({ htmlContent: html })}
                  />
                ) : (
                  <IntegrationsSection
                    integrations={activePage.integrations}
                    onChange={integrations => updateActivePage({ integrations })}
                    user={user}
                    pageIndex={pageIndex}
                    onUpgradeRequired={handleUpgradeRequired}
                  />
                )}
              </div>

              {/* ── SAVE PAGE BUTTON (bottom) ──────────── */}
              <div className="border-t border-white/5 p-4 bg-[#0f1117] space-y-3 flex-shrink-0">

                {/* Output URL reminder */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600">URL:</span>
                  <span className="text-emerald-400 font-mono truncate flex-1">
                    {user.username}.siteraiz.com/{activePage.slug}
                  </span>
                </div>

                {/* Status chips */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    {
                      label: 'Links',
                      active: activePage.detectedLinks.some(l => l.affiliateReplacement) || !!activePage.affiliateLinks.globalLink,
                      icon: '🔗',
                      color: 'violet',
                    },
                    {
                      label: 'Pixel',
                      active: !!activePage.integrations.metaPixel || !!activePage.integrations.googleTag,
                      icon: '📊',
                      color: 'blue',
                    },
                    {
                      label: 'WhatsApp',
                      active: !!activePage.integrations.whatsappNumber,
                      icon: '💬',
                      color: 'emerald',
                    },
                  ].map(chip => (
                    <div key={chip.label} className={`rounded-lg p-2 text-center border transition-all ${
                      chip.active
                        ? chip.color === 'violet' ? 'bg-violet-500/10 border-violet-500/20'
                        : chip.color === 'blue' ? 'bg-blue-500/10 border-blue-500/20'
                        : 'bg-emerald-500/10 border-emerald-500/20'
                        : 'bg-white/3 border-white/5'
                    }`}>
                      <div className="text-sm">{chip.icon}</div>
                      <div className={`text-[10px] font-semibold mt-0.5 ${
                        chip.active
                          ? chip.color === 'violet' ? 'text-violet-400'
                          : chip.color === 'blue' ? 'text-blue-400'
                          : 'text-emerald-400'
                          : 'text-slate-700'
                      }`}>
                        {chip.active ? '✓' : '–'}
                      </div>
                      <div className="text-slate-600 text-[9px] mt-0.5">{chip.label}</div>
                    </div>
                  ))}
                </div>

                {/* Main save button */}
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 font-bold text-sm rounded-xl transition-all shadow-lg disabled:opacity-70 ${
                    saveSuccess
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 shadow-emerald-900/20'
                      : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 shadow-violet-900/30'
                  }`}
                >
                  {isSaving ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Salvando página...
                    </>
                  ) : saveSuccess ? (
                    <>✅ Página salva com sucesso!</>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                      </svg>
                      💾 Salvar Página
                    </>
                  )}
                </button>

                <button
                  onClick={goSavedPages}
                  className="w-full py-1.5 text-slate-600 text-xs hover:text-slate-400 transition-colors"
                >
                  ← Ver todas as páginas
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="text-5xl mb-4">📄</div>
              <h3 className="text-white font-bold text-lg mb-2">Nenhuma página selecionada</h3>
              <p className="text-slate-500 text-sm mb-6">Volte para home e crie uma nova página.</p>
              <button
                onClick={goHome}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold text-sm rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg"
              >
                🏠 Voltar ao Início
              </button>
            </div>
          )}
        </div>

        {/* ── HTML EDITOR / PREVIEW (Right) ──────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#0c0e18] min-h-[400px] lg:min-h-0">
          {activePage ? (
            <HtmlEditor
              html={activePage.htmlContent ?? ''}
              onChange={html => updateActivePage({ htmlContent: html })}
              pageName={activePage.name}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="text-6xl mb-4">🚀</div>
              <h2 className="text-white text-xl font-bold mb-2">CloneBuilder</h2>
              <p className="text-slate-500 text-sm text-center max-w-xs">
                Selecione uma página para editar o HTML e configurar integrações.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showClonerWizard && (
        <ClonerWizard
          user={user}
          pagesCount={pages.length}
          onComplete={handleWizardComplete}
          onCancel={() => setShowClonerWizard(false)}
        />
      )}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSelectPlan={handlePlanSelect}
        currentPlan={user.plan}
        triggerReason={paymentReason}
      />
      <DemoPlanSwitcher user={user} setUser={setUser} />
    </div>
  );
}

// ── DEMO PLAN SWITCHER (bottom-right, for demonstration only) ──
function DemoPlanSwitcher({ user, setUser }: { user: User; setUser: React.Dispatch<React.SetStateAction<User>> }) {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-[#0f1117] border border-white/10 rounded-2xl p-3 shadow-2xl">
        <p className="text-slate-600 text-[10px] text-center mb-2 font-mono uppercase tracking-wider">[ DEMO ]</p>
        <div className="flex gap-1.5">
          {(['free', 'starter', 'agency'] as Plan[]).map(plan => (
            <button
              key={plan}
              onClick={() => setUser(u => ({ ...u, plan }))}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                user.plan === plan
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-slate-500 hover:bg-white/10 hover:text-slate-300'
              }`}
            >
              {plan === 'free' ? 'Free' : plan === 'starter' ? 'Starter' : 'Agency'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
