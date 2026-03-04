// ============================================================
// INTEGRATIONS SECTION
// Handles: Meta Pixel, Google Tag, WhatsApp
//
// LIMIT RULES:
// - FREE plan: Pixel & Google Tag only on page index 0 (first page)
// - PREMIUM plans: Pixel & Google Tag on all pages
// - WhatsApp: always configurable for all plans
// ============================================================

import React, { useState } from 'react';
import { Integrations } from '../types';
import { canConfigureTracking } from '../store/useStore';
import { User } from '../types';

interface IntegrationsSectionProps {
  integrations: Integrations;
  onChange: (integrations: Integrations) => void;
  user: User;
  pageIndex: number;
  onUpgradeRequired: (reason: string) => void;
}

// Country codes for WhatsApp
const COUNTRY_CODES = [
  { code: '55', flag: '🇧🇷', name: 'Brasil' },
  { code: '1', flag: '🇺🇸', name: 'EUA/Canadá' },
  { code: '351', flag: '🇵🇹', name: 'Portugal' },
  { code: '34', flag: '🇪🇸', name: 'Espanha' },
  { code: '44', flag: '🇬🇧', name: 'Reino Unido' },
  { code: '49', flag: '🇩🇪', name: 'Alemanha' },
  { code: '54', flag: '🇦🇷', name: 'Argentina' },
  { code: '56', flag: '🇨🇱', name: 'Chile' },
  { code: '57', flag: '🇨🇴', name: 'Colômbia' },
  { code: '52', flag: '🇲🇽', name: 'México' },
];

const IntegrationsSection: React.FC<IntegrationsSectionProps> = ({
  integrations,
  onChange,
  user,
  pageIndex,
  onUpgradeRequired,
}) => {
  const [showWhatsAppPreview, setShowWhatsAppPreview] = useState(false);
  const [copiedPixel, setCopiedPixel] = useState(false);

  // Check if tracking can be configured for current user/page
  const trackingAllowed = canConfigureTracking(user, pageIndex);

  // Generate the WhatsApp link dynamically
  // Format: https://wa.me/{country_code}{number}?text={encoded_message}
  const generateWhatsAppLink = () => {
    const { whatsappCountry, whatsappNumber, whatsappMessage } = integrations;
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    if (!cleanNumber) return '';

    let url = `https://wa.me/${whatsappCountry}${cleanNumber}`;
    if (whatsappMessage) {
      url += `?text=${encodeURIComponent(whatsappMessage)}`;
    }
    return url;
  };

  // Handle pixel field click when not allowed (free plan, not first page)
  const handleTrackingClick = (field: 'pixel' | 'google') => {
    if (!trackingAllowed) {
      onUpgradeRequired(
        field === 'pixel'
          ? '⚠️ No plano Free, o Meta Pixel só pode ser configurado na primeira página. Faça upgrade para ativar em todas as páginas.'
          : '⚠️ No plano Free, o Google Tag só pode ser configurado na primeira página. Faça upgrade para ativar em todas as páginas.'
      );
    }
  };

  const whatsappLink = generateWhatsAppLink();

  // Generate the pixel script snippet for preview
  const pixelScript = integrations.metaPixel
    ? `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s){...}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${integrations.metaPixel}');
fbq('track', 'PageView');
</script>`
    : '';

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-lg shadow-lg shadow-blue-900/30">
          ⚙️
        </div>
        <div>
          <h2 className="text-white font-bold text-lg">Integrações</h2>
          <p className="text-slate-400 text-sm">Configure pixels, analytics e atendimento</p>
        </div>
      </div>

      {/* Tracking Limitation Warning */}
      {!trackingAllowed && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
          <span className="text-amber-400 flex-shrink-0 mt-0.5">⚠️</span>
          <div>
            <p className="text-amber-300 font-medium text-sm">Limitação do Plano Free</p>
            <p className="text-amber-400/80 text-xs mt-1">
              No plano gratuito, Pixel Meta e Google Tag só podem ser configurados na <strong>primeira página</strong>.
              <button
                onClick={() => onUpgradeRequired('Faça upgrade para configurar rastreamento em todas as suas páginas.')}
                className="text-amber-300 underline ml-1 hover:text-amber-200"
              >
                Fazer upgrade
              </button>
            </p>
          </div>
        </div>
      )}

      {/* ── META PIXEL ── */}
      <div className="bg-[#1a1d2e] border border-white/5 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <span className="text-blue-400 text-sm font-bold">f</span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">Meta Pixel (Facebook)</h3>
              <p className="text-slate-500 text-xs">Rastreamento de conversões e remarketing</p>
            </div>
          </div>
          {!trackingAllowed && (
            <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-1 rounded-full">
              🔒 Premium
            </span>
          )}
          {integrations.metaPixel && trackingAllowed && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>
              Ativo
            </span>
          )}
        </div>

        <div
          onClick={() => handleTrackingClick('pixel')}
          className={!trackingAllowed ? 'cursor-not-allowed' : ''}
        >
          <input
            type="text"
            value={integrations.metaPixel}
            onChange={e => trackingAllowed && onChange({ ...integrations, metaPixel: e.target.value })}
            placeholder="Ex: 1234567890123456"
            disabled={!trackingAllowed}
            className={`w-full bg-[#0f1117] border rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none transition-all text-sm font-mono ${
              trackingAllowed
                ? 'border-white/10 focus:border-blue-500'
                : 'border-white/5 opacity-50 cursor-not-allowed'
            }`}
          />
        </div>

        {integrations.metaPixel && trackingAllowed && (
          <div className="mt-3">
            <div className="bg-[#0f1117] rounded-lg p-3 border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-500 text-xs font-mono">Código gerado:</span>
                <button
                  onClick={() => { navigator.clipboard.writeText(pixelScript); setCopiedPixel(true); setTimeout(() => setCopiedPixel(false), 2000); }}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  {copiedPixel ? '✓ Copiado' : 'Copiar'}
                </button>
              </div>
              <code className="text-emerald-400 text-xs leading-relaxed">
                fbq('init', '<span className="text-amber-400">{integrations.metaPixel}</span>');
              </code>
            </div>
          </div>
        )}
      </div>

      {/* ── GOOGLE TAG ── */}
      <div className="bg-[#1a1d2e] border border-white/5 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
              <span className="text-lg">G</span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">Google Tag (Analytics / Ads)</h3>
              <p className="text-slate-500 text-xs">GA4, Google Ads e GTM</p>
            </div>
          </div>
          {!trackingAllowed && (
            <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-1 rounded-full">
              🔒 Premium
            </span>
          )}
          {integrations.googleTag && trackingAllowed && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>
              Ativo
            </span>
          )}
        </div>

        <div onClick={() => handleTrackingClick('google')} className={!trackingAllowed ? 'cursor-not-allowed' : ''}>
          <input
            type="text"
            value={integrations.googleTag}
            onChange={e => trackingAllowed && onChange({ ...integrations, googleTag: e.target.value })}
            placeholder="Ex: G-XXXXXXXXXX ou GTM-XXXXXX"
            disabled={!trackingAllowed}
            className={`w-full bg-[#0f1117] border rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none transition-all text-sm font-mono ${
              trackingAllowed
                ? 'border-white/10 focus:border-red-500'
                : 'border-white/5 opacity-50 cursor-not-allowed'
            }`}
          />
        </div>

        {integrations.googleTag && trackingAllowed && (
          <div className="mt-3 bg-[#0f1117] rounded-lg p-3 border border-white/5">
            <code className="text-emerald-400 text-xs">
              gtag('config', '<span className="text-amber-400">{integrations.googleTag}</span>');
            </code>
          </div>
        )}
      </div>

      {/* ── WHATSAPP ── */}
      <div className="bg-[#1a1d2e] border border-emerald-500/20 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <span className="text-emerald-400 text-lg">📱</span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">WhatsApp</h3>
              <p className="text-slate-500 text-xs">Botão flutuante na página clonada</p>
            </div>
          </div>
          <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-full">
            ✓ Sempre disponível
          </span>
        </div>

        <div className="space-y-3">
          {/* Country + Number */}
          <div>
            <label className="text-slate-400 text-xs font-medium mb-2 block">Número do WhatsApp</label>
            <div className="flex gap-2">
              <select
                value={integrations.whatsappCountry}
                onChange={e => onChange({ ...integrations, whatsappCountry: e.target.value })}
                className="bg-[#0f1117] border border-white/10 rounded-xl px-3 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all text-sm appearance-none cursor-pointer min-w-[110px]"
              >
                {COUNTRY_CODES.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.flag} +{c.code}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={integrations.whatsappNumber}
                onChange={e => onChange({ ...integrations, whatsappNumber: e.target.value.replace(/\D/g, '') })}
                placeholder="11999887766"
                className="flex-1 bg-[#0f1117] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none focus:border-emerald-500 transition-all text-sm font-mono"
              />
            </div>
          </div>

          {/* Pre-filled message */}
          <div>
            <label className="text-slate-400 text-xs font-medium mb-2 block">
              Mensagem pré-preenchida <span className="text-slate-600">(opcional)</span>
            </label>
            <textarea
              value={integrations.whatsappMessage}
              onChange={e => onChange({ ...integrations, whatsappMessage: e.target.value })}
              placeholder="Olá! Vim pelo site e tenho interesse..."
              rows={2}
              className="w-full bg-[#0f1117] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-700 focus:outline-none focus:border-emerald-500 transition-all text-sm resize-none"
            />
          </div>

          {/* Generated Link Preview */}
          {whatsappLink && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"/>
                  Link gerado dinamicamente:
                </span>
                <button
                  onClick={() => setShowWhatsAppPreview(!showWhatsAppPreview)}
                  className="text-xs text-emerald-400/70 hover:text-emerald-300"
                >
                  {showWhatsAppPreview ? 'Ocultar' : 'Ver'} preview
                </button>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-emerald-300 text-xs break-all flex-1 font-mono">
                  {whatsappLink}
                </code>
                <button
                  onClick={() => navigator.clipboard.writeText(whatsappLink)}
                  className="flex-shrink-0 w-7 h-7 bg-emerald-500/20 hover:bg-emerald-500/30 rounded-lg flex items-center justify-center text-emerald-400 transition-colors"
                  title="Copiar link"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>

              {/* WhatsApp floating button preview */}
              {showWhatsAppPreview && (
                <div className="mt-4 border-t border-emerald-500/20 pt-4">
                  <p className="text-slate-500 text-xs mb-3">Preview do botão flutuante:</p>
                  <div className="relative h-24 bg-[#0f1117] rounded-xl overflow-hidden border border-white/5">
                    <div className="absolute bottom-3 right-3">
                      <a
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-900/50 hover:bg-emerald-400 transition-colors"
                      >
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                      </a>
                    </div>
                    <div className="flex items-center justify-center h-full text-slate-700 text-xs">
                      [Página clonada]
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationsSection;
