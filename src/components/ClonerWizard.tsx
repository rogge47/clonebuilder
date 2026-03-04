// ============================================================
// CLONER WIZARD – The heart of CloneBuilder
//
// STEP 1 – "Colar link do produtor"
//   User pastes the producer's page URL.
//   The engine simulates fetching and identifies all links
//   (CTAs, buttons, anchors) present in the page.
//
// STEP 2 – "Substituir links de afiliado"
//   Each detected link is shown side-by-side with an input
//   where the user types their affiliate replacement.
//   A "global" field replaces ALL at once.
//   The engine generates the final HTML with substitutions.
//   The output URL (username.siteraiz.com/slug) is shown.
// ============================================================

import React, { useState, useCallback } from 'react';
import { User, DetectedLink, PageConfig } from '../types';
import { createEmptyPage } from '../store/useStore';

interface ClonerWizardProps {
  user: User;
  pagesCount: number;
  onComplete: (page: PageConfig) => void;
  onCancel: () => void;
}

// ── Slugify helper ──────────────────────────────────────────
const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

// ── Link type badge colors ──────────────────────────────────
const typeColors: Record<DetectedLink['type'], string> = {
  cta: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  button: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  anchor: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  other: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};
const typeLabels: Record<DetectedLink['type'], string> = {
  cta: '🎯 CTA',
  button: '🔘 Botão',
  anchor: '🔗 Link',
  other: '📎 Outro',
};

// ── Simulated link detection engine ──────────────────────────
// In production this would: fetch(producerUrl) → parse DOM → extract hrefs
// Here we simulate realistic results based on common landing page patterns
const detectLinksFromUrl = (url: string): DetectedLink[] => {
  const domain = (() => {
    try { return new URL(url).hostname.replace('www.', ''); }
    catch { return url; }
  })();

  // Simulated detected links for demo purposes
  // In production: replace with actual DOM parsing / backend scraping
  const mockLinks: DetectedLink[] = [
    {
      id: 'link_1',
      originalUrl: `https://${domain}/checkout`,
      context: 'COMPRAR AGORA – Botão principal CTA',
      type: 'cta',
      affiliateReplacement: '',
    },
    {
      id: 'link_2',
      originalUrl: `https://${domain}/checkout?offer=bonus`,
      context: 'GARANTIR COM BÔNUS – Segundo CTA',
      type: 'cta',
      affiliateReplacement: '',
    },
    {
      id: 'link_3',
      originalUrl: `https://${domain}/`,
      context: 'Logo / Link de volta ao topo',
      type: 'anchor',
      affiliateReplacement: '',
    },
    {
      id: 'link_4',
      originalUrl: `https://${domain}/checkout?coupon=10off`,
      context: 'ASSISTA AGORA COM DESCONTO – Botão de vídeo',
      type: 'button',
      affiliateReplacement: '',
    },
    {
      id: 'link_5',
      originalUrl: `https://${domain}/terms`,
      context: 'Termos de uso – Rodapé',
      type: 'other',
      affiliateReplacement: '',
    },
  ];

  return mockLinks;
};

// ── Generate final cloned HTML ────────────────────────────────
// Replaces all original URLs with affiliate links in the HTML template
const generateClonedHtml = (
  page: Omit<PageConfig, 'htmlContent'>,
  detectedLinks: DetectedLink[],
  globalLink: string
): string => {
  const name = page.name;
  const producerUrl = page.producerUrl;

  // For each link, resolve replacement (individual or fallback to global)
  const resolvedLinks = detectedLinks.map(l => ({
    ...l,
    finalUrl: l.affiliateReplacement || globalLink || l.originalUrl,
  }));

  const ctaLink = resolvedLinks.find(l => l.type === 'cta')?.finalUrl || globalLink || '#';
  const cta2Link = resolvedLinks.filter(l => l.type === 'cta')[1]?.finalUrl || ctaLink;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0a; color: #fff; }

    /* Hero */
    .hero {
      background: linear-gradient(135deg, #1a0533 0%, #0d1b4b 50%, #0a2d2d 100%);
      min-height: 90vh; display: flex; align-items: center; justify-content: center;
      text-align: center; padding: 60px 24px; position: relative; overflow: hidden;
    }
    .hero::before {
      content: ''; position: absolute; inset: 0;
      background: radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.25) 0%, transparent 70%);
    }
    .hero-content { position: relative; max-width: 800px; margin: 0 auto; }
    .badge {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(139,92,246,0.15); border: 1px solid rgba(139,92,246,0.35);
      color: #c4b5fd; font-size: 13px; font-weight: 600; padding: 8px 18px;
      border-radius: 100px; margin-bottom: 28px;
    }
    .badge-dot { width: 7px; height: 7px; border-radius: 50%; background: #8b5cf6; animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
    .hero h1 { font-size: clamp(2.2rem, 5vw, 4rem); font-weight: 900; line-height: 1.1; margin-bottom: 20px; }
    .hero h1 span { background: linear-gradient(90deg, #8b5cf6, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
    .hero p { font-size: 1.2rem; color: rgba(255,255,255,0.65); max-width: 560px; margin: 0 auto 40px; line-height: 1.7; }
    .cta-group { display: flex; flex-direction: column; gap: 14px; align-items: center; }
    .cta-btn {
      display: inline-flex; align-items: center; gap: 10px;
      background: linear-gradient(135deg, #7c3aed, #a855f7);
      color: #fff; font-weight: 800; font-size: 1.1rem;
      padding: 18px 48px; border-radius: 100px; text-decoration: none;
      box-shadow: 0 8px 32px rgba(139,92,246,0.45); transition: all 0.25s;
      border: none; cursor: pointer;
    }
    .cta-btn:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 12px 40px rgba(139,92,246,0.6); }
    .cta-btn-secondary {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.75);
      font-weight: 600; font-size: 0.95rem; padding: 14px 36px;
      border-radius: 100px; text-decoration: none;
      border: 1px solid rgba(255,255,255,0.12); transition: all 0.25s; cursor: pointer;
    }
    .cta-btn-secondary:hover { background: rgba(255,255,255,0.1); color: #fff; }
    .trust { color: rgba(255,255,255,0.4); font-size: 12px; margin-top: 18px; }

    /* Features */
    .features { padding: 80px 24px; background: #0d0d0d; }
    .features-inner { max-width: 1000px; margin: 0 auto; }
    .section-title { text-align: center; font-size: 2rem; font-weight: 800; margin-bottom: 12px; }
    .section-sub { text-align: center; color: rgba(255,255,255,0.5); margin-bottom: 52px; font-size: 1rem; }
    .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
    .feature-card {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
      border-radius: 16px; padding: 28px; transition: all 0.2s;
    }
    .feature-card:hover { border-color: rgba(139,92,246,0.3); background: rgba(139,92,246,0.05); }
    .feature-icon { font-size: 2rem; margin-bottom: 16px; }
    .feature-title { font-weight: 700; font-size: 1.05rem; margin-bottom: 8px; }
    .feature-desc { color: rgba(255,255,255,0.5); font-size: 0.9rem; line-height: 1.6; }

    /* CTA bottom */
    .cta-bottom {
      background: linear-gradient(135deg, #1a0533, #0d1b4b);
      padding: 80px 24px; text-align: center;
    }
    .cta-bottom h2 { font-size: 2.2rem; font-weight: 900; margin-bottom: 16px; }
    .cta-bottom p { color: rgba(255,255,255,0.6); margin-bottom: 36px; font-size: 1rem; }

    /* Footer */
    footer { background: #050505; padding: 24px; text-align: center; color: rgba(255,255,255,0.25); font-size: 12px; }

    /* Responsive */
    @media (max-width: 600px) {
      .cta-btn { padding: 16px 32px; font-size: 1rem; }
      .hero { min-height: 70vh; }
    }
  </style>
</head>
<body>

  <!-- HERO SECTION -->
  <section class="hero">
    <div class="hero-content">
      <div class="badge">
        <span class="badge-dot"></span>
        Oferta por tempo limitado
      </div>
      <h1>Transforme Seu Resultado com<br><span>${name}</span></h1>
      <p>
        Página clonada de <strong style="color:rgba(255,255,255,0.8)">${producerUrl}</strong> —
        com seus links de afiliado já aplicados.
      </p>
      <div class="cta-group">
        <a href="${ctaLink}" class="cta-btn">
          🚀 QUERO COMEÇAR AGORA
        </a>
        <a href="${cta2Link}" class="cta-btn-secondary">
          Ver como funciona →
        </a>
        <p class="trust">🔒 Garantia de 7 dias · Acesso imediato</p>
      </div>
    </div>
  </section>

  <!-- FEATURES -->
  <section class="features">
    <div class="features-inner">
      <h2 class="section-title">Por que escolher agora?</h2>
      <p class="section-sub">Tudo que você precisa para transformar seus resultados.</p>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">⚡</div>
          <div class="feature-title">Acesso Imediato</div>
          <div class="feature-desc">Comece agora mesmo, sem esperar. Seu acesso é liberado na hora do pagamento.</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <div class="feature-title">Método Comprovado</div>
          <div class="feature-desc">Estratégias testadas e validadas por milhares de alunos com resultados reais.</div>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔒</div>
          <div class="feature-title">Garantia Total</div>
          <div class="feature-desc">7 dias de garantia incondicional. Se não gostar, devolvemos 100% do seu dinheiro.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA BOTTOM -->
  <section class="cta-bottom">
    <h2>Não Perca Esta Oportunidade</h2>
    <p>Vagas limitadas. Garanta a sua agora com condição especial.</p>
    <a href="${ctaLink}" class="cta-btn">
      🔥 GARANTIR MINHA VAGA AGORA
    </a>
  </section>

  <footer>
    <p>© ${new Date().getFullYear()} ${name}. Todos os direitos reservados.</p>
    <p style="margin-top:8px">Clonado via <a href="https://clonebuilder.app" style="color:rgba(139,92,246,0.7);text-decoration:none">CloneBuilder</a> · ${resolvedLinks.filter(l => l.affiliateReplacement).length} links substituídos</p>
  </footer>

</body>
</html>`;
};

// ══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════
const ClonerWizard: React.FC<ClonerWizardProps> = ({
  user,
  pagesCount,
  onComplete,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 state
  const [producerUrl, setProducerUrl] = useState('');
  const [pageName, setPageName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [urlError, setUrlError] = useState('');

  // Step 2 state
  const [detectedLinks, setDetectedLinks] = useState<DetectedLink[]>([]);
  const [globalLink, setGlobalLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // ── Slug sync ──────────────────────────────────────────────
  const handleNameChange = (v: string) => {
    setPageName(v);
    if (!slugManual) setSlug(slugify(v));
  };
  const handleSlugChange = (v: string) => {
    setSlug(slugify(v));
    setSlugManual(true);
  };

  const finalSlug = slug || slugify(pageName) || `pagina-${pagesCount + 1}`;
  const finalName = pageName.trim() || `Página ${pagesCount + 1}`;

  // ── Step 1 → Step 2: Scan producer URL ───────────────────
  const handleScanUrl = useCallback(async () => {
    setUrlError('');
    const trimmed = producerUrl.trim();

    if (!trimmed) {
      setUrlError('Cole o link do produtor para continuar.');
      return;
    }

    // Basic URL validation
    try {
      const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
      if (!u.hostname) throw new Error();
    } catch {
      setUrlError('URL inválida. Exemplo: https://pagina-do-produtor.com');
      return;
    }

    setIsScanning(true);

    // Simulate async page fetch + link detection
    // In production: POST /api/scan-page { url } → returns detected links
    await new Promise(r => setTimeout(r, 2200));

    const normalizedUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const links = detectLinksFromUrl(normalizedUrl);
    setDetectedLinks(links);

    // Auto-fill page name from domain if empty
    if (!pageName) {
      try {
        const domain = new URL(normalizedUrl).hostname.replace('www.', '').split('.')[0];
        const name = domain.charAt(0).toUpperCase() + domain.slice(1);
        handleNameChange(name);
      } catch {}
    }

    setIsScanning(false);
    setStep(2);
  }, [producerUrl, pageName]);

  // ── Update individual link replacement ───────────────────
  const updateLinkReplacement = (id: string, value: string) => {
    setDetectedLinks(prev =>
      prev.map(l => (l.id === id ? { ...l, affiliateReplacement: value } : l))
    );
  };

  // ── Apply global link to all detected links ───────────────
  const applyGlobalToAll = () => {
    if (!globalLink) return;
    setDetectedLinks(prev =>
      prev.map(l => ({ ...l, affiliateReplacement: globalLink }))
    );
  };

  // ── Step 2 → Complete: Generate cloned page ────────────────
  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    await new Promise(r => setTimeout(r, 1200));

    const normalizedUrl = producerUrl.startsWith('http')
      ? producerUrl
      : `https://${producerUrl}`;

    const basePage = createEmptyPage(finalName, user.plan, finalSlug, normalizedUrl, user.username);

    // Generate cloned HTML with affiliate links applied
    const html = generateClonedHtml(basePage, detectedLinks, globalLink);

    const completedPage: PageConfig = {
      ...basePage,
      detectedLinks,
      affiliateLinks: {
        mainLink:
          detectedLinks.find(l => l.type === 'cta')?.affiliateReplacement || globalLink,
        secondaryLink:
          detectedLinks.filter(l => l.type === 'cta')[1]?.affiliateReplacement || '',
        globalLink,
      },
      originalHtml: `<!-- Original page: ${normalizedUrl} -->`,
      htmlContent: html,
      status: 'draft',
    };

    setIsGenerating(false);
    onComplete(completedPage);
  }, [finalName, finalSlug, producerUrl, user, detectedLinks, globalLink, onComplete]);

  const replacedCount = detectedLinks.filter(
    l => l.affiliateReplacement || globalLink
  ).length;

  // ══════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onCancel} />

      {/* Modal */}
      <div className="relative bg-[#0f1117] border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">

        {/* ── HEADER ─────────────────────────────────────── */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5 flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-xl shadow-lg shadow-violet-900/40">
            {step === 1 ? '🔍' : '🔗'}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-bold text-lg leading-tight">
              {step === 1 ? 'Colar Link do Produtor' : 'Substituir Links de Afiliado'}
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">
              {step === 1
                ? 'Cole o link da página do produtor — o motor detectará todos os links'
                : `${detectedLinks.length} links detectados · substitua pelos seus links de afiliado`}
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {[1, 2].map(s => (
              <div
                key={s}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                  s === step
                    ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                    : s < step
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-600'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
            ))}
          </div>

          <button
            onClick={onCancel}
            className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/10 transition-all text-sm ml-1 flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* ── BODY ───────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">

          {/* ═══ STEP 1: PASTE URL ═══════════════════════ */}
          {step === 1 && (
            <div className="p-6 space-y-6">

              {/* How it works banner */}
              <div className="flex gap-3 bg-violet-500/5 border border-violet-500/15 rounded-xl p-4">
                <span className="text-violet-400 text-xl flex-shrink-0 mt-0.5">⚡</span>
                <div>
                  <p className="text-violet-300 text-sm font-semibold mb-1">Como funciona:</p>
                  <ol className="text-slate-400 text-xs space-y-1 list-decimal list-inside">
                    <li>Cole o link da página do produtor abaixo</li>
                    <li>O motor escaneia e detecta todos os links da página</li>
                    <li>Você substitui cada link pelo seu link de afiliado</li>
                    <li>A página clonada é gerada com sua URL de saída</li>
                  </ol>
                </div>
              </div>

              {/* Producer URL field */}
              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  🌐 Link da Página do Produtor <span className="text-red-400">*</span>
                </label>
                <div className={`flex rounded-xl overflow-hidden border transition-colors ${
                  urlError ? 'border-red-500/60' : 'border-white/10 focus-within:border-violet-500'
                }`}>
                  <div className="flex items-center bg-white/4 border-r border-white/10 px-3 py-3.5">
                    <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={producerUrl}
                    onChange={e => { setProducerUrl(e.target.value); setUrlError(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleScanUrl()}
                    placeholder="https://pagina-do-produtor.com"
                    autoFocus
                    className="flex-1 bg-transparent px-4 py-3.5 text-white text-sm placeholder-slate-600 focus:outline-none"
                  />
                  {producerUrl && (
                    <button
                      onClick={() => { setProducerUrl(''); setUrlError(''); }}
                      className="px-3 text-slate-600 hover:text-slate-400 transition-colors"
                    >✕</button>
                  )}
                </div>
                {urlError && (
                  <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                    <span>⚠️</span> {urlError}
                  </p>
                )}
                <p className="text-slate-600 text-xs mt-2">
                  Ex: https://hotmart.com/produto/xyz ou https://minha-pagina-de-vendas.com
                </p>
              </div>

              {/* Page name */}
              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  📝 Nome da Página (interno)
                </label>
                <input
                  type="text"
                  value={pageName}
                  onChange={e => handleNameChange(e.target.value)}
                  placeholder={`Página ${pagesCount + 1}`}
                  className="w-full bg-white/4 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors text-sm"
                />
              </div>

              {/* URL slug */}
              <div>
                <label className="block text-slate-200 text-sm font-semibold mb-3">
                  🔗 URL de Saída
                </label>
                <div className="flex rounded-xl overflow-hidden border border-white/10 focus-within:border-violet-500 transition-colors">
                  <div className="flex items-center bg-white/4 border-r border-white/10 px-3 py-3.5 text-slate-500 text-xs font-mono whitespace-nowrap">
                    {user.username}.siteraiz.com/
                  </div>
                  <input
                    type="text"
                    value={slug}
                    onChange={e => handleSlugChange(e.target.value)}
                    placeholder={`pagina-${pagesCount + 1}`}
                    className="flex-1 bg-transparent px-3 py-3.5 text-violet-400 font-mono text-sm placeholder-slate-700 focus:outline-none"
                  />
                </div>
                <div className="mt-2 flex items-center gap-2 bg-white/3 border border-white/5 rounded-lg px-3 py-2.5">
                  <svg className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  <span className="text-emerald-400 font-mono text-xs break-all">
                    https://{user.username}.siteraiz.com/{finalSlug}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(`https://${user.username}.siteraiz.com/${finalSlug}`)}
                    className="ml-auto text-slate-600 hover:text-emerald-400 transition-colors flex-shrink-0"
                    title="Copiar URL"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ═══ STEP 2: REPLACE LINKS ═══════════════════ */}
          {step === 2 && (
            <div className="p-6 space-y-5">

              {/* Global affiliate link (applies to all) */}
              <div className="bg-gradient-to-br from-violet-500/10 to-purple-500/5 border border-violet-500/25 rounded-xl p-4">
                <label className="flex items-center gap-2 text-violet-300 text-sm font-bold mb-3">
                  <span className="w-5 h-5 rounded-full bg-violet-500/30 flex items-center justify-center text-xs">★</span>
                  Link Global de Afiliado
                  <span className="text-xs font-normal text-violet-400/70 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20 ml-auto">
                    Substitui TODOS
                  </span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                    </div>
                    <input
                      type="url"
                      value={globalLink}
                      onChange={e => setGlobalLink(e.target.value)}
                      placeholder="https://seu-link-de-afiliado.com"
                      className="w-full bg-[#1a1d2e] border border-violet-500/25 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-all text-sm"
                    />
                  </div>
                  <button
                    onClick={applyGlobalToAll}
                    disabled={!globalLink}
                    className="px-4 py-3 bg-violet-600/80 hover:bg-violet-600 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Aplicar em todos
                  </button>
                </div>
                <p className="text-slate-500 text-xs mt-2">
                  Preencha aqui para substituir todos os {detectedLinks.length} links de uma vez.
                </p>
              </div>

              {/* Progress bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${(replacedCount / detectedLinks.length) * 100}%` }}
                  />
                </div>
                <span className="text-slate-400 text-xs font-mono flex-shrink-0">
                  {replacedCount}/{detectedLinks.length} links
                </span>
              </div>

              {/* Detected links list */}
              <div className="space-y-3">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  Links detectados na página do produtor
                </p>

                {detectedLinks.map((link, i) => (
                  <div
                    key={link.id}
                    className={`border rounded-xl p-4 transition-all ${
                      link.affiliateReplacement
                        ? 'border-emerald-500/25 bg-emerald-500/5'
                        : 'border-white/8 bg-white/3 hover:border-white/15'
                    }`}
                  >
                    {/* Link info */}
                    <div className="flex items-start gap-2.5 mb-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-slate-400 text-xs font-bold mt-0.5">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${typeColors[link.type]}`}>
                            {typeLabels[link.type]}
                          </span>
                          {link.affiliateReplacement && (
                            <span className="text-xs text-emerald-400 font-semibold">✓ Substituído</span>
                          )}
                        </div>
                        <p className="text-slate-300 text-xs font-medium mt-1.5 leading-relaxed">
                          {link.context}
                        </p>
                        <p className="text-slate-600 text-xs mt-0.5 font-mono truncate">
                          Original: {link.originalUrl}
                        </p>
                      </div>
                    </div>

                    {/* Replacement input */}
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                      </div>
                      <input
                        type="url"
                        value={link.affiliateReplacement}
                        onChange={e => updateLinkReplacement(link.id, e.target.value)}
                        placeholder={`Seu link de afiliado para substituir${link.type === 'cta' ? ' este CTA' : ''}`}
                        className={`w-full text-sm pl-9 pr-4 py-2.5 rounded-lg border focus:outline-none transition-all placeholder-slate-700 ${
                          link.affiliateReplacement
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 focus:border-emerald-400'
                            : 'bg-white/3 border-white/10 text-white focus:border-violet-500 focus:bg-violet-500/5'
                        }`}
                      />
                      {/* Use global */}
                      {globalLink && !link.affiliateReplacement && (
                        <button
                          onClick={() => updateLinkReplacement(link.id, globalLink)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-violet-400 hover:text-violet-300 bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 rounded font-medium transition-colors"
                        >
                          usar global
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Output URL preview */}
              <div className="bg-white/3 border border-white/8 rounded-xl p-4">
                <p className="text-slate-400 text-xs font-semibold mb-2 uppercase tracking-wider">
                  🌐 URL de Saída Gerada
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-mono text-sm break-all flex-1">
                    https://{user.username}.siteraiz.com/{finalSlug}
                  </span>
                  <button
                    onClick={() => navigator.clipboard.writeText(`https://${user.username}.siteraiz.com/${finalSlug}`)}
                    className="text-slate-600 hover:text-emerald-400 transition-colors flex-shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── FOOTER ─────────────────────────────────────── */}
        <div className="flex gap-3 px-6 py-4 border-t border-white/5 flex-shrink-0 bg-[#0f1117]">
          {step === 1 ? (
            <>
              <button
                onClick={onCancel}
                className="px-5 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleScanUrl}
                disabled={isScanning || !producerUrl.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-violet-900/30 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isScanning ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Escaneando página...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Escanear e Detectar Links →
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setStep(1)}
                className="px-5 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors text-sm font-medium flex items-center gap-2"
              >
                ← Voltar
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-500 hover:to-teal-500 transition-all shadow-lg shadow-emerald-900/30 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Gerando página clonada...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Gerar Página Clonada ({replacedCount}/{detectedLinks.length} substituídos)
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClonerWizard;
