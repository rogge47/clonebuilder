// ============================================================
// PAYMENT MODAL
// Triggered when user exceeds their plan limit
// Shows plan options and simulates Stripe checkout
// ============================================================

import React, { useState } from 'react';
import { PlanDetails, Plan } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (plan: Plan) => void;
  currentPlan: Plan;
  triggerReason: string;
}

const PLANS: PlanDetails[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    priceValue: 0,
    period: '/sempre',
    maxPages: 1,
    features: [
      '1 página ativa',
      'Pixel & Google Tag (1ª página)',
      'WhatsApp ilimitado',
      'Links de afiliado',
    ],
    color: 'from-slate-500 to-slate-600',
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$5.99',
    priceValue: 5.99,
    period: '/mês',
    maxPages: 30,
    popular: true,
    features: [
      'Até 30 páginas ativas',
      'Pixel & Google Tag em todas',
      'WhatsApp ilimitado',
      'Links de afiliado avançado',
      'Suporte prioritário',
    ],
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'agency',
    name: 'Agency',
    price: '$19.99',
    priceValue: 19.99,
    period: '/mês',
    maxPages: 'unlimited',
    features: [
      'Páginas ilimitadas',
      'Pixel & Google Tag em todas',
      'WhatsApp ilimitado',
      'Multi-usuário (em breve)',
      'API de integração',
      'Suporte dedicado',
    ],
    color: 'from-amber-500 to-orange-500',
  },
];

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onSelectPlan,
  currentPlan,
  triggerReason,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'plans' | 'checkout' | 'success'>('plans');
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvv: '', name: '' });

  if (!isOpen) return null;

  // Simulate Stripe checkout process
  // In production: replace with real Stripe.js integration
  const handleCheckout = async () => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
    setIsProcessing(false);
    setCheckoutStep('success');
    setTimeout(() => {
      onSelectPlan(selectedPlan!);
      onClose();
      setCheckoutStep('plans');
      setSelectedPlan(null);
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    return value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
  };

  const formatExpiry = (value: string) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').slice(0, 5);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-[#0f1117] border border-white/10 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-[#0f1117] border-b border-white/10 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {checkoutStep === 'success' ? '🎉 Pagamento Aprovado!' : '🚀 Upgrade do Plano'}
            </h2>
            {checkoutStep === 'plans' && (
              <p className="text-slate-400 text-sm mt-1">{triggerReason}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {/* Plans Step */}
          {checkoutStep === 'plans' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => plan.id !== 'free' && setSelectedPlan(plan.id)}
                    className={`relative rounded-xl border-2 p-5 cursor-pointer transition-all duration-200 ${
                      plan.id === 'free'
                        ? 'border-white/5 bg-white/3 opacity-60 cursor-not-allowed'
                        : selectedPlan === plan.id
                        ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
                        : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span className="bg-gradient-to-r from-violet-500 to-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                          MAIS POPULAR
                        </span>
                      </div>
                    )}
                    {currentPlan === plan.id && (
                      <div className="absolute -top-3 right-4">
                        <span className="bg-slate-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                          SEU PLANO
                        </span>
                      </div>
                    )}

                    <div className={`inline-flex p-2 rounded-lg bg-gradient-to-br ${plan.color} mb-4`}>
                      <span className="text-white text-lg">
                        {plan.id === 'free' ? '🆓' : plan.id === 'starter' ? '⚡' : '🏢'}
                      </span>
                    </div>

                    <h3 className="text-white font-bold text-lg">{plan.name}</h3>
                    <div className="flex items-baseline gap-1 mt-1 mb-4">
                      <span className="text-3xl font-black text-white">{plan.price}</span>
                      <span className="text-slate-400 text-sm">{plan.period}</span>
                    </div>

                    <div className="text-slate-400 text-xs mb-4">
                      {plan.maxPages === 'unlimited' ? 'Páginas ilimitadas' : `Até ${plan.maxPages} página${(plan.maxPages as number) > 1 ? 's' : ''}`}
                    </div>

                    <ul className="space-y-2">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <span className="text-emerald-400 mt-0.5 flex-shrink-0">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    {plan.id !== 'free' && selectedPlan === plan.id && (
                      <div className="mt-4 flex items-center gap-2 text-violet-400 text-sm font-medium">
                        <span>✓</span> Selecionado
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  disabled={!selectedPlan}
                  onClick={() => selectedPlan && setCheckoutStep('checkout')}
                  className="px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-violet-900/30"
                >
                  Continuar para Pagamento →
                </button>
              </div>
            </>
          )}

          {/* Checkout Step */}
          {checkoutStep === 'checkout' && selectedPlan && (
            <div className="max-w-md mx-auto">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 flex items-center justify-between">
                <div>
                  <div className="text-white font-bold">{PLANS.find(p => p.id === selectedPlan)?.name} Plan</div>
                  <div className="text-slate-400 text-sm">Cobrança mensal recorrente</div>
                </div>
                <div className="text-2xl font-black text-white">
                  {PLANS.find(p => p.id === selectedPlan)?.price}
                  <span className="text-sm font-normal text-slate-400">/mês</span>
                </div>
              </div>

              {/* Simulated Stripe-like form */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-4">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-slate-400 text-sm">🔒 Pagamento seguro via</span>
                  <span className="bg-[#635BFF] text-white text-xs font-bold px-2 py-0.5 rounded">Stripe</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-slate-400 text-xs font-medium mb-1.5 block">Nome no Cartão</label>
                    <input
                      type="text"
                      value={cardData.name}
                      onChange={e => setCardData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="João Silva"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 text-xs font-medium mb-1.5 block">Número do Cartão</label>
                    <input
                      type="text"
                      value={cardData.number}
                      onChange={e => setCardData(prev => ({ ...prev, number: formatCardNumber(e.target.value) }))}
                      placeholder="4242 4242 4242 4242"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 text-xs font-medium mb-1.5 block">Validade</label>
                      <input
                        type="text"
                        value={cardData.expiry}
                        onChange={e => setCardData(prev => ({ ...prev, expiry: formatExpiry(e.target.value) }))}
                        placeholder="MM/AA"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 text-xs font-medium mb-1.5 block">CVV</label>
                      <input
                        type="text"
                        value={cardData.cvv}
                        onChange={e => setCardData(prev => ({ ...prev, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        placeholder="•••"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 transition-colors font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-slate-500 text-xs text-center mb-4">
                Ao confirmar, você concorda com nossos Termos de Serviço. Cancele quando quiser.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setCheckoutStep('plans')}
                  className="flex-1 py-3 border border-white/10 text-slate-400 font-medium rounded-xl hover:bg-white/5 transition-colors"
                >
                  ← Voltar
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={isProcessing || !cardData.number || !cardData.expiry || !cardData.cvv || !cardData.name}
                  className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl hover:from-violet-500 hover:to-purple-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-violet-900/30 flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      Processando...
                    </>
                  ) : (
                    `Assinar ${PLANS.find(p => p.id === selectedPlan)?.price}/mês`
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Success Step */}
          {checkoutStep === 'success' && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🎉</span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Plano ativado com sucesso!</h3>
              <p className="text-slate-400">Seu novo plano já está ativo. Aproveite!</p>
              <div className="mt-4 flex items-center justify-center">
                <svg className="animate-spin w-5 h-5 text-violet-400 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                <span className="text-slate-400 text-sm">Redirecionando...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
