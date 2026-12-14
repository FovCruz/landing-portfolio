import React, { useEffect, useState } from 'react';
import { LuArrowLeft, LuKeyRound, LuLoader2, LuLogIn } from 'react-icons/lu';
import BackgroundWrapper from '../components/BackgroundWrapper';
import { BRAND_GIF } from '../components/Navbar';
import { AppProvider } from '../context/AppContext';
import { DEV_CREDENTIALS, authMode, login } from './auth';
import { REPO } from './github';
import { setToken, startSession } from './session';

/**
 * /login_admin — acceso al modo de edición visual.
 * Usuario + contraseña (hash SHA-256 en variables de entorno) y/o token de GitHub.
 */
const inputCls =
  'w-full rounded-xl border border-line/20 bg-accent/[0.02] px-4 py-3 text-[0.95rem] font-light text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent/70';
const labelCls = 'mb-2 block font-mono text-[0.62rem] font-light uppercase tracking-[0.22em] text-champagne';

const LoginForm = ({ onSuccess, onBack }) => {
  const mode = authMode();
  const [form, setForm] = useState({ user: '', pass: '', token: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = 'Acceso administrador';
    return () => {
      meta.remove();
      document.title = prevTitle;
    };
  }, []);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user, token } = await login(form);
      startSession(user);
      if (token) setToken(token);
      onSuccess();
    } catch (err) {
      setError(err.message);
      setForm((f) => ({ ...f, pass: '' }));
    } finally {
      setLoading(false);
    }
  };

  const tokenOnly = mode === 'token-only';

  return (
    <main className="grid min-h-screen place-items-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <img src={BRAND_GIF} alt="" className="h-14 w-14 rounded-full object-cover" />
          <p className="eyebrow mt-6">
            <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
            Administración
            <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
          </p>
          <h1 className="mt-4 text-3xl font-extralight text-accent sm:text-4xl">Modo de edición</h1>
          <p className="mt-3 text-sm font-light text-muted">Edita el sitio sobre sí mismo y publica los cambios en vivo.</p>
        </div>

        <form onSubmit={onSubmit} className="card mt-10 flex flex-col gap-5 p-6 sm:p-8" noValidate>
          {!tokenOnly && (
            <>
              <div>
                <label htmlFor="admin-user" className={labelCls}>
                  Usuario / Email
                </label>
                <input id="admin-user" name="user" autoComplete="username" className={inputCls} value={form.user} onChange={onChange} />
              </div>
              <div>
                <label htmlFor="admin-pass" className={labelCls}>
                  Contraseña
                </label>
                <input
                  id="admin-pass"
                  name="pass"
                  type="password"
                  autoComplete="current-password"
                  className={inputCls}
                  value={form.pass}
                  onChange={onChange}
                />
              </div>
            </>
          )}
          <div>
            <label htmlFor="admin-token" className={labelCls}>
              GitHub token {tokenOnly ? '' : '(opcional, necesario para publicar)'}
            </label>
            <div className="relative">
              <LuKeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="admin-token"
                name="token"
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder="github_pat_…"
                className={`${inputCls} pl-11 font-mono text-sm`}
                value={form.token}
                onChange={onChange}
              />
            </div>
            <p className="mt-2 text-xs font-light leading-relaxed text-muted">
              Fine-grained token con <code className="text-champagne">Contents: Read and write</code> solo sobre <code className="text-champagne">{REPO}</code>. Se guarda
              únicamente en esta pestaña.
            </p>
          </div>

          {mode === 'dev' && (
            <p className="rounded-lg border border-gold/40 px-3 py-2 text-xs font-light text-gold">
              Entorno local sin variables configuradas: usuario <code>{DEV_CREDENTIALS.user}</code> / contraseña <code>{DEV_CREDENTIALS.pass}</code>.
            </p>
          )}

          {error && (
            <p role="alert" className="text-sm font-light text-red-400">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary mt-1" disabled={loading}>
            {loading ? <LuLoader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LuLogIn className="h-4 w-4" aria-hidden="true" />}
            {loading ? 'Verificando…' : 'Entrar al modo edición'}
          </button>
        </form>

        <div className="mt-8 flex justify-center">
          <button type="button" onClick={onBack} className="btn-ghost !py-2 text-xs">
            <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al sitio
          </button>
        </div>
      </div>
    </main>
  );
};

const LoginPage = (props) => (
  <AppProvider>
    <BackgroundWrapper>
      <LoginForm {...props} />
    </BackgroundWrapper>
  </AppProvider>
);

export default LoginPage;
