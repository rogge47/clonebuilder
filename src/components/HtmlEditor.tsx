// ============================================================
// HTML EDITOR / PREVIEW PANEL
// Large central editing area for the cloned page HTML
// Supports: code view, visual preview, import from URL
// ============================================================

import React, { useState } from 'react';

interface HtmlEditorProps {
  html: string;
  onChange: (html: string) => void;
  pageName: string;
}

const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Página de Vendas</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #f8f9fa; }
    .hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; padding: 80px 40px; text-align: center; }
    .hero h1 { font-size: 3rem; font-weight: 900; margin-bottom: 20px; }
    .hero p { font-size: 1.3rem; opacity: 0.9; margin-bottom: 40px; }
    .cta-btn { background: #ff6b35; color: white; padding: 18px 48px;
               font-size: 1.2rem; font-weight: 700; border: none;
               border-radius: 50px; cursor: pointer; text-decoration: none;
               display: inline-block; transition: transform 0.2s; }
    .cta-btn:hover { transform: scale(1.05); }
    .features { padding: 80px 40px; max-width: 1000px; margin: 0 auto; }
    .features h2 { text-align: center; font-size: 2rem; margin-bottom: 40px; color: #333; }
    .feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; }
    .feature-card { background: white; padding: 30px; border-radius: 16px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.08); text-align: center; }
    .feature-card .icon { font-size: 2.5rem; margin-bottom: 16px; }
    .feature-card h3 { font-size: 1.2rem; margin-bottom: 10px; color: #333; }
    .feature-card p { color: #666; font-size: 0.95rem; line-height: 1.6; }
    .cta-section { background: #1a1a2e; color: white; padding: 80px 40px; text-align: center; }
    .cta-section h2 { font-size: 2.5rem; margin-bottom: 20px; }
    .cta-section p { font-size: 1.1rem; opacity: 0.8; margin-bottom: 40px; }
  </style>
</head>
<body>
  <section class="hero">
    <h1>🚀 Transforme sua vida agora!</h1>
    <p>Descubra o método que já ajudou mais de 50.000 pessoas a alcançar a liberdade financeira</p>
    <a href="{{MAIN_LINK}}" class="cta-btn">QUERO COMEÇAR AGORA →</a>
  </section>

  <section class="features">
    <h2>Por que escolher nosso método?</h2>
    <div class="feature-grid">
      <div class="feature-card">
        <div class="icon">💰</div>
        <h3>Renda Passiva</h3>
        <p>Ganhe dinheiro mesmo enquanto dorme com nossas estratégias comprovadas</p>
      </div>
      <div class="feature-card">
        <div class="icon">📱</div>
        <h3>100% Online</h3>
        <p>Trabalhe de qualquer lugar do mundo com apenas um computador ou celular</p>
      </div>
      <div class="feature-card">
        <div class="icon">🎓</div>
        <h3>Suporte Completo</h3>
        <p>Comunidade exclusiva e suporte 24/7 para acelerar seus resultados</p>
      </div>
    </div>
  </section>

  <section class="cta-section">
    <h2>Pronto para mudar de vida?</h2>
    <p>Acesso imediato + Garantia de 30 dias ou seu dinheiro de volta</p>
    <a href="{{SECONDARY_LINK}}" class="cta-btn" style="background: #f59e0b">
      GARANTIR MINHA VAGA COM DESCONTO 🔥
    </a>
  </section>
</body>
</html>`;

const HtmlEditor: React.FC<HtmlEditorProps> = ({ html, onChange, pageName }) => {
  const [mode, setMode] = useState<'code' | 'preview' | 'split'>('split');
  const [isImporting, setIsImporting] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [showImport, setShowImport] = useState(false);

  const loadSample = () => {
    onChange(SAMPLE_HTML);
  };

  // Simulate URL import (in production: use a scraping API/proxy)
  const handleImportUrl = async () => {
    if (!importUrl) return;
    setIsImporting(true);
    await new Promise(r => setTimeout(r, 1500));
    // Simulated import result
    onChange(SAMPLE_HTML.replace('{{MAIN_LINK}}', importUrl).replace('{{SECONDARY_LINK}}', importUrl));
    setIsImporting(false);
    setShowImport(false);
    setImportUrl('');
  };

  const lineCount = html.split('\n').length;
  const charCount = html.length;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#0f1117]">
        <div className="flex items-center gap-2">
          {/* View Mode Tabs */}
          <div className="flex bg-white/5 rounded-lg p-0.5">
            {(['code', 'split', 'preview'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  mode === m
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                {m === 'code' ? '{ } Código' : m === 'preview' ? '👁 Preview' : '⊟ Split'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats */}
          <span className="text-slate-600 text-xs hidden sm:block">
            {lineCount} linhas · {charCount.toLocaleString()} chars
          </span>

          {/* Import URL */}
          <button
            onClick={() => setShowImport(!showImport)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-white border border-white/10 hover:border-white/20 rounded-lg transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Importar URL
          </button>

          {/* Sample */}
          {!html && (
            <button
              onClick={loadSample}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-violet-400 hover:text-violet-300 border border-violet-500/30 hover:border-violet-400/50 rounded-lg transition-all"
            >
              ✨ Carregar exemplo
            </button>
          )}
        </div>
      </div>

      {/* Import URL Bar */}
      {showImport && (
        <div className="flex items-center gap-2 p-3 bg-[#1a1d2e] border-b border-white/5">
          <svg className="w-4 h-4 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
          </svg>
          <input
            type="url"
            value={importUrl}
            onChange={e => setImportUrl(e.target.value)}
            placeholder="https://pagina-para-clonar.com"
            className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none"
          />
          <button
            onClick={handleImportUrl}
            disabled={isImporting || !importUrl}
            className="px-4 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-lg disabled:opacity-40 transition-colors flex items-center gap-1.5"
          >
            {isImporting ? (
              <>
                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Importando...
              </>
            ) : (
              'Importar'
            )}
          </button>
          <button onClick={() => setShowImport(false)} className="text-slate-500 hover:text-slate-300 text-sm">✕</button>
        </div>
      )}

      {/* Editor Area */}
      <div className={`flex-1 flex overflow-hidden ${mode === 'split' ? 'flex-row' : 'flex-col'}`}>
        {/* Code Editor */}
        {(mode === 'code' || mode === 'split') && (
          <div className={`flex flex-col ${mode === 'split' ? 'w-1/2 border-r border-white/5' : 'flex-1'}`}>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#0c0e18] border-b border-white/5">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60"/>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60"/>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60"/>
              </div>
              <span className="text-slate-600 text-xs ml-2 font-mono">{pageName || 'index'}.html</span>
            </div>
            <div className="flex flex-1 overflow-hidden">
              {/* Line numbers */}
              <div className="bg-[#0c0e18] text-slate-700 text-xs font-mono py-4 px-2 select-none min-w-[40px] text-right overflow-hidden flex-shrink-0">
                {html.split('\n').map((_, i) => (
                  <div key={i} className="leading-[1.6rem]">{i + 1}</div>
                ))}
                {html === '' && <div className="leading-[1.6rem]">1</div>}
              </div>
              <textarea
                value={html}
                onChange={e => onChange(e.target.value)}
                placeholder={`<!-- Cole aqui o HTML da sua página clonada -->\n<!-- Use {{MAIN_LINK}} e {{SECONDARY_LINK}} como placeholders -->`}
                spellCheck={false}
                className="flex-1 bg-[#0c0e18] text-emerald-300 font-mono text-xs leading-[1.6rem] py-4 px-3 resize-none focus:outline-none placeholder-slate-800 overflow-auto"
                style={{ tabSize: 2 }}
                onKeyDown={e => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    const start = e.currentTarget.selectionStart;
                    const end = e.currentTarget.selectionEnd;
                    const newVal = html.substring(0, start) + '  ' + html.substring(end);
                    onChange(newVal);
                    setTimeout(() => {
                      e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 2;
                    }, 0);
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* Preview */}
        {(mode === 'preview' || mode === 'split') && (
          <div className={`flex flex-col ${mode === 'split' ? 'w-1/2' : 'flex-1'}`}>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#0c0e18] border-b border-white/5">
              <span className="text-slate-600 text-xs">Live Preview</span>
              {html && (
                <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>
                  Ao vivo
                </span>
              )}
            </div>
            <div className="flex-1 bg-white overflow-hidden">
              {html ? (
                <iframe
                  srcDoc={html}
                  title="Preview"
                  className="w-full h-full border-none"
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full bg-[#0c0e18]">
                  <div className="text-5xl mb-4">🖥️</div>
                  <p className="text-slate-500 text-sm">Preview aparecerá aqui</p>
                  <p className="text-slate-600 text-xs mt-1">Cole o HTML ou carregue um exemplo</p>
                  <button
                    onClick={loadSample}
                    className="mt-4 px-4 py-2 bg-violet-600/20 border border-violet-500/30 text-violet-400 text-xs rounded-lg hover:bg-violet-600/30 transition-colors"
                  >
                    ✨ Carregar página de exemplo
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HtmlEditor;
