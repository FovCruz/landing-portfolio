import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';
import { LuArrowUpRight, LuContact, LuSend } from 'react-icons/lu';
import SectionWrapper from './SectionWrapper';
import Icon from './ui/Icon';
import { usePreferences } from '../context/AppContext';
import { pick } from '../data/portfolioData';
import { useContent, useEditor } from '../context/ContentContext';
import { AddButton, AdminButton, EditActions } from './edit/Editable';

// El formulario envía a la función serverless api/contact.js (Resend). Ver ADMIN_GUIDE.md.
const CONTACT_ENDPOINT = '/api/contact';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Campo minimalista: sin etiqueta visible (la etiqueta queda solo para lectores de pantalla),
 * placeholder descriptivo y contorno de 1px que se ilumina en #fdc al enfocar o acercar el mouse.
 */
const Field = ({ id, label, placeholder, error, as = 'input', className = '', ...props }) => {
  const Tag = as;
  return (
    <div className={`relative flex flex-col ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="glow-edge rounded-xl">
        <Tag
          id={id}
          name={id}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`block w-full rounded-xl border bg-accent/[0.015] px-5 py-4 text-[0.98rem] font-light tracking-wide text-ink outline-none transition-[border-color,background-color] duration-300 placeholder:font-extralight placeholder:tracking-wide placeholder:text-muted/60 focus:border-accent/70 focus:bg-accent/[0.035] ${
            error ? 'border-red-400/70' : 'border-line/20 hover:border-line/35'
          } ${as === 'textarea' ? 'min-h-[11rem] resize-y' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-light text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};

const ContactSection = () => {
  const { t } = useTranslation();
  const { lang, theme } = usePreferences();
  const { channels } = useContent();
  const editor = useEditor();
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [status, setStatus] = useState('idle'); // idle · sending · success · error
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const swalTheme =
    theme === 'dark'
      ? { background: '#10141d', color: '#ece6e0', confirmButtonColor: '#ffddcc', iconColor: '#ffddcc' }
      : { background: '#fffdf9', color: '#261f1a', confirmButtonColor: '#805226', iconColor: '#805226' };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = t('contact.errName');
    if (!form.email.trim()) next.email = t('contact.errEmail');
    else if (!EMAIL_RE.test(form.email.trim())) next.email = t('contact.errEmailInvalid');
    if (!form.message.trim()) next.message = t('contact.errMessage');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending || !validate()) return;
    setSending(true);
    setStatus('sending');
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website, // honeypot
          lang,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        // Errores de validación del servidor: se muestran junto a cada campo.
        if (res.status === 400 && data.fields) {
          const map = { name: 'errName', email: data.fields.email === 'invalid' ? 'errEmailInvalid' : 'errEmail', message: 'errMessage' };
          setErrors(Object.fromEntries(Object.keys(data.fields).map((k) => [k, t(`contact.${map[k] || 'errMessage'}`)])));
          setStatus('idle');
          return;
        }
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setForm({ name: '', email: '', message: '', website: '' });
      setStatus('success');
      Swal.fire({ title: t('contact.successTitle'), text: t('contact.successText'), icon: 'success', timer: 5000, showConfirmButton: false, ...swalTheme });
    } catch (err) {
      setStatus('error');
      Swal.fire({ title: t('contact.failTitle'), text: t('contact.failText'), icon: 'error', ...swalTheme });
    } finally {
      setSending(false);
    }
  };

  return (
    <SectionWrapper id="contacto" tkey="contact">
      <form onSubmit={onSubmit} noValidate data-z-item className="relative mx-auto flex max-w-5xl flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="name" label={t('contact.name')} placeholder={t('contact.phName')} value={form.name} onChange={onChange} error={errors.name} autoComplete="name" />
          <Field
            id="email"
            type="email"
            label={t('contact.email')}
            placeholder={t('contact.phEmail')}
            value={form.email}
            onChange={onChange}
            error={errors.email}
            autoComplete="email"
          />
        </div>
        <Field id="message" as="textarea" label={t('contact.message')} placeholder={t('contact.phMessage')} value={form.message} onChange={onChange} error={errors.message} />
        {/* Honeypot anti-spam: invisible para personas y lectores de pantalla. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} />
        </div>
        <div className="flex flex-col items-center gap-3 pt-2">
          <button type="submit" className="btn-primary min-w-[14rem]" disabled={sending}>
            <LuSend className="h-4 w-4" aria-hidden="true" />
            {sending ? t('contact.sending') : t('contact.send')}
          </button>
          <p role="status" aria-live="polite" className={`min-h-[1.25rem] text-center text-xs font-light ${status === 'error' ? 'text-red-400' : 'text-champagne'}`}>
            {status === 'sending' && t('contact.statusSending')}
            {status === 'success' && t('contact.statusSuccess')}
            {status === 'error' && t('contact.statusError')}
          </p>
        </div>
      </form>

      <div data-z-item className="mx-auto mt-20 max-w-5xl">
        <p className="eyebrow flex justify-center">
          <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
          {t('contact.channels')}
          <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 empty:hidden">
          <AddButton kind="channel" label={t('admin.addChannel')} />
          <AdminButton icon={LuContact} onClick={() => editor.edit('contact')}>
            {t('admin.editContact')}
          </AdminButton>
        </div>
        <ul className="mt-8 grid border-t border-line/15 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map((ch, chIndex) => {
            const external = !/^(mailto:|tel:)/.test(ch.href);
            return (
              <li key={ch.key} className="border-b border-line/15">
                <a
                  href={ch.href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="group flex items-start gap-4 px-2 py-6 sm:px-5"
                >
                  <Icon name={ch.icon} className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.98rem] font-light text-accent">{pick(ch.label, lang)}</span>
                    <span className="mt-0.5 block text-xs font-light text-muted">{pick(ch.description, lang)}</span>
                    <span className="mt-2 block truncate font-mono text-[0.7rem] font-light text-ink/70 transition-colors duration-300 group-hover:text-accent">
                      {ch.linkText || ch.href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, '').replace(/\/$/, '')}
                    </span>
                  </span>
                  <LuArrowUpRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted/60 transition-colors duration-300 group-hover:text-accent"
                    aria-hidden="true"
                  />
                  {external && <span className="sr-only">{t('a11y.newTab')}</span>}
                </a>
                <EditActions kind="channel" index={chIndex} canMove compact className="-mt-2 px-2 pb-5 pl-11 sm:px-5 sm:pl-14" />
              </li>
            );
          })}
        </ul>
      </div>
    </SectionWrapper>
  );
};

export default ContactSection;
