import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { format } from 'date-fns';
import api from '../services/api.js';

const CHECK = (
  <svg className="w-5 h-5 text-brand-secondary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

export default function Premium() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const features = [
    t.premium.feature1,
    t.premium.feature2,
    t.premium.feature3,
    t.premium.feature4,
    t.premium.feature5,
  ];

  const handleUpgrade = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/subscription/create-checkout-session');
      window.location.href = data.url;
    } catch (err) {
      setError(err.response?.data?.message || t.common.error);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-brand-primary/10 text-brand-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
          <span>★</span> Premium
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{t.premium.title}</h1>
        <p className="text-brand-muted text-lg">{t.premium.subtitle}</p>
      </div>

      {user?.isPremium && (
        <div className="card p-8 text-center mb-6">
          <div className="text-4xl mb-3">🏆</div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">{t.premium.alreadyPremium}</h2>
          {user.premiumSince && (
            <p className="text-brand-muted text-sm">
              {t.premium.activeSince}: {format(new Date(user.premiumSince), 'dd/MM/yyyy')}
            </p>
          )}
          <Link to="/dashboard" className="btn-primary inline-block mt-5 px-8 py-2.5">
            {t.nav.dashboard}
          </Link>
        </div>
      )}

      {!user?.isPremium && (
        <div className="card border-2 border-brand-secondary p-8 relative overflow-hidden">
          <div className="absolute top-4 right-4 bg-brand-secondary text-white text-xs font-bold px-3 py-1 rounded-full">
            PREMIUM
          </div>

          <div className="mb-6">
            <div className="flex items-end gap-1">
              <span className="text-5xl font-extrabold text-gray-900">€{t.premium.price}</span>
              <span className="text-brand-muted mb-1.5">{t.premium.period}</span>
            </div>
            <p className="text-xs text-brand-muted mt-1">{t.premium.cancelAnytime}</p>
          </div>

          <ul className="space-y-3 mb-8">
            {features.map((f, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-700 text-sm">
                {CHECK}
                {f}
              </li>
            ))}
          </ul>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm mb-4">{error}</div>
          )}

          {!user ? (
            <div className="space-y-3">
              <Link to="/register" className="btn-primary w-full py-3 text-center block">
                {t.scout.ctaRegister}
              </Link>
              <p className="text-center text-sm text-brand-muted">
                {t.register.haveAccount}{' '}
                <Link to="/login" className="text-brand-secondary font-medium hover:underline">{t.nav.login}</Link>
              </p>
            </div>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  {t.common.loading}
                </>
              ) : (
                t.premium.cta
              )}
            </button>
          )}

          <p className="text-center text-xs text-brand-muted mt-4 flex items-center justify-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Pagamento sicuro tramite Stripe
          </p>
        </div>
      )}
    </div>
  );
}
