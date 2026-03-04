// ============================================================
// AFFILIATE SECTION – Editor view (post-wizard)
// Shows already-configured affiliate links from the wizard.
// Allows editing link replacements and re-applying to HTML.
// ============================================================

import React, { useState } from 'react';
import { AffiliateLinks, DetectedLink } from '../types';

interface AffiliateSectionProps {
  links: AffiliateLinks;
  detectedLinks: DetectedLink[];
  producerUrl: string;
  outputUrl: string;
  onChange: (links: AffiliateLinks) => void;
  onDetectedLinksChange: (links: DetectedLink[]) => void;
  previewHtml: string;
  onHtmlChange: (html: string) => void;
}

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

const AffiliateSection: React.FC<AffiliateSectionProps> = ({
  links,
  detectedLinks,
  producerUrl,
  outputUrl,
  onChange,
  onDetectedLinksChange,
  previewHtml,
  onHtmlChange,
}) => {
  const [applied, setApplied] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const replacedCount = detectedLinks.filter(l => l.affiliateReplacement || links.globalLink).length;

  // Re-apply all affiliate link substitutions to the HTML
  // Replaces all <a href="..."> with the appropriate affiliate link
  const applyLinksToHtml = () => {
    let html = previewHtml;

    detectedLinks.forEach(link => {
      const replacement = link.affiliateReplacement || links.globalLink;
      if (replacement && link.originalUrl) {
        // Escape special regex characters in the original URL
        const escaped = link.originalUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'g');
        html = html.replace(regex, replacement);
      }
    });

    // Also replace all remaining hrefs if global link is set
    if (links.globalLink) {
      html = html.replace(
        /(<a[^>]*?)href=["'][^"']*["']([^>]*>)/gi,
        `$1href="${links.globalLink}"$2`
      );
    }

    // Replace placeholder tokens
    if (links.mainLink) {
      html = html.replace(/{{MAIN_LINK}}/g, links.mainLink);
    }
    if (links.secondaryLink) {
      html = html.replace(/{{SECONDARY_LINK}}/g, links.secondaryLink);
    }

    onHtmlChange(html);
    setApplied(true);
    setTimeout(() => setApplied(false), 3000);
  };

  const updateLink = (id: string, value: string) => {
    onDetectedLinksChange(
      detectedLinks.map(l => (l.id === id ? { ...l, affiliateReplacement: value } : l))
    );
  };

  const applyGlobalToAll = () => {
    if (!links.globalLink) return;
    onDetectedLinksChange(
      detectedLinks.map(l => ({ ...l, affiliateReplacement: links.globalLink }))
    );
  };

  return (
    <div className="space-y-5">

      {/* Section Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-lg shadow-lg shadow-violet-900/30">
          🔗
        </div>
        <div>
          <h2 className="text-white font-bold text-base">Links de Afiliado</h2>
          <p className="text-slate-500 text-xs mt-0.5">
            {replacedCount}/{detectedLinks.length} links configurados
          </p>
        </div>
      </div>

      {/* Producer URL (readonly reminder) */}
      {producerUrl && (
        <div className="flex items-center gap-2 bg-white/3 border border-white/8 rounded-xl px-3 py-2.5">
          <svg className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
          </svg>
          <div className="min-w-0 flex-1">
            <p className="text-slate-600 text-[10px] uppercase tracking-wider font-medium">Página do produtor</p>
            <p className="text-slate-400 text-xs truncate font-mono">{producerUrl}</p>
          </div>
        </div>
      )}

      {/* Output URL */}
      <div className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-3 py-2.5">
        <svg className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-emerald-600 text-[10px] uppercase tracking-wider font-medium">URL de saída</p>
          <p className="text-emerald-400 text-xs font-mono truncate">{outputUrl}</p>
        </div>
        <button
          onClick={() => { navigator.clipboard.writeText(outputUrl); setCopiedOutput(true); setTimeout(() => setCopiedOutput(false), 2000); }}
          className="text-emerald-600 hover:text-emerald-400 transition-colors flex-shrink-0 text-xs font-medium"
        >
          {copiedOutput ? '✓' : '📋'}
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${detectedLinks.length > 0 ? (replacedCount / detectedLinks.length) * 100 : 0}%` }}
          />
        </div>
        <span className="text-slate-500 text-xs font-mono">{replacedCount}/{detectedLinks.length}</span>
      </div>

      {/* Global link */}
      <div className="bg-violet-500/5 border border-violet-500/15 rounded-xl p-4 space-y-3">
        <label className="flex items-center gap-2 text-violet-300 text-sm font-semibold">
          <span className="w-5 h-5 rounded-full bg-violet-500/25 flex items-center justify-center text-xs">★</span>
          Link Global
          <span className="ml-auto text-[10px] font-normal text-violet-400/70 bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
            Substitui TODOS
          </span>
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <input
              type="url"
              value={links.globalLink}
              onChange={e => onChange({ ...links, globalLink: e.target.value })}
              placeholder="https://seu-link-de-afiliado.com"
              className="w-full bg-[#1a1d2e] border border-violet-500/20 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-700 focus:outline-none focus:border-violet-500 transition-all text-sm"
            />
          </div>
          <button
            onClick={applyGlobalToAll}
            disabled={!links.globalLink}
            className="px-3 py-2.5 bg-violet-600/80 hover:bg-violet-600 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            Aplicar todos
          </button>
        </div>
      </div>

      {/* Individual links */}
      {detectedLinks.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">
            Links detectados ({detectedLinks.length})
          </p>
          {detectedLinks.map((link, i) => (
            <div
              key={link.id}
              className={`border rounded-xl p-3 transition-all ${
                link.affiliateReplacement
                  ? 'border-emerald-500/20 bg-emerald-500/5'
                  : 'border-white/8 bg-white/2'
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                <span className="text-slate-600 text-xs font-bold w-4 flex-shrink-0 mt-0.5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${typeColors[link.type]}`}>
                      {typeLabels[link.type]}
                    </span>
                    {link.affiliateReplacement && (
                      <span className="text-[10px] text-emerald-400 font-semibold">✓</span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">{link.context}</p>
                  <p className="text-slate-700 text-[10px] font-mono truncate mt-0.5">{link.originalUrl}</p>
                </div>
              </div>
              <div className="relative">
                <input
                  type="url"
                  value={link.affiliateReplacement}
                  onChange={e => updateLink(link.id, e.target.value)}
                  placeholder="Seu link de afiliado..."
                  className={`w-full text-xs px-3 py-2 rounded-lg border focus:outline-none transition-all placeholder-slate-700 ${
                    link.affiliateReplacement
                      ? 'bg-emerald-500/8 border-emerald-500/20 text-emerald-300 focus:border-emerald-400'
                      : 'bg-white/3 border-white/10 text-white focus:border-violet-500'
                  }`}
                />
                {links.globalLink && !link.affiliateReplacement && (
                  <button
                    onClick={() => updateLink(link.id, links.globalLink)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-violet-400 hover:text-violet-300 bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 rounded font-medium transition-colors"
                  >
                    usar global
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main link + secondary (extra fields) */}
      <div className="space-y-3 pt-1">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Links Principais</p>
        <div>
          <label className="flex items-center gap-2 text-slate-300 text-xs font-medium mb-1.5">
            <span className="w-4 h-4 rounded-full bg-violet-500/20 text-violet-400 text-[9px] flex items-center justify-center font-bold">1</span>
            Link Principal
          </label>
          <input
            type="url"
            value={links.mainLink}
            onChange={e => onChange({ ...links, mainLink: e.target.value })}
            placeholder="https://seu-link-principal.com"
            className="w-full bg-white/3 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-700 focus:outline-none focus:border-violet-500 transition-colors text-xs"
          />
        </div>
        <div>
          <label className="flex items-center gap-2 text-slate-300 text-xs font-medium mb-1.5">
            <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-400 text-[9px] flex items-center justify-center font-bold">2</span>
            Link Secundário
          </label>
          <input
            type="url"
            value={links.secondaryLink}
            onChange={e => onChange({ ...links, secondaryLink: e.target.value })}
            placeholder="https://seu-link-secundario.com"
            className="w-full bg-white/3 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-700 focus:outline-none focus:border-blue-500 transition-colors text-xs"
          />
        </div>
      </div>

      {/* Apply & Copy buttons */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={applyLinksToHtml}
          disabled={replacedCount === 0 && !links.globalLink}
          className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all ${
            applied
              ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed'
          }`}
        >
          {applied ? '✓ Aplicado!' : '⚡ Aplicar no HTML'}
        </button>
        <button
          onClick={() => { navigator.clipboard.writeText(previewHtml); setCopiedHtml(true); setTimeout(() => setCopiedHtml(false), 2000); }}
          className="flex items-center gap-1.5 px-4 py-2.5 border border-white/10 text-slate-400 font-medium text-xs rounded-xl hover:bg-white/5 transition-all"
        >
          {copiedHtml ? '✓' : (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          )}
          Copiar HTML
        </button>
      </div>
    </div>
  );
};

export default AffiliateSection;
