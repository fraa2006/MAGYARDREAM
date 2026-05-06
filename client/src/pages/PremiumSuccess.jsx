import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import api from '../services/api.js';

export default function PremiumSuccess() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const { t } = useLanguage();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    if (!sessionId) { setStatus('error'); return; }

    api.get(`/subscription/verify-session?session_id=${sessionId}`)
      .then(() => refreshUser())
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <svg className="animate-spin w-10 h-10 mx-auto text-brand-primary mb-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        <p className="text-brand-muted">{t.common.loading}</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">❌</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{t.common.error}</h1>
        <p className="text-brand-muted mb-6">Impossibile verificare il pagamento. Contatta il supporto.</p>
        <Link to="/premium" className="btn-primary px-6 py-2.5">Torna al Premium</Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{t.premium.alreadyPremium}</h1>
      <p className="text-brand-muted mb-8">
        Il tuo account è ora Premium. Puoi caricare i tuoi video e farti vedere dagli scout!
      </p>
      <Link to="/dashboard" className="btn-primary px-8 py-3">
        {t.nav.dashboard}
      </Link>
    </div>
  );
}
