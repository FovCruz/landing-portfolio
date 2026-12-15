import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuDownload, LuExternalLink, LuFileText, LuFileUp, LuPrinter, LuSparkles } from 'react-icons/lu';
import Modal from '../ui/Modal';
import CVDocument from './CVDocument';
import { useCV, usePreferences } from '../../context/AppContext';
import { useAsset, useContent, useEditor } from '../../context/ContentContext';
import { AdminButton } from '../edit/Editable';

/** Imprime un nodo HTML en un iframe oculto con las hojas de estilo del sitio (→ "Guardar como PDF"). */
const printNode = (node) => {
  if (!node) return;
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(frame);
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((n) => n.outerHTML)
    .join('');
  const doc = frame.contentDocument;
  doc.open();
  doc.write(
    `<!doctype html><html lang="${document.documentElement.lang}"><head><meta charset="utf-8"><title>CV</title>${styles}<style>@page{size:A4;margin:10mm}html,body{background:#fff!important}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>${node.outerHTML}</body></html>`
  );
  doc.close();
  setTimeout(() => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  }, 400);
};

/**
 * Visor de CV en vivo dentro de la página.
 * - "Vista interactiva": render HTML bilingüe desde portfolioData (funciona en cualquier móvil).
 * - "PDF": el PDF consolidado de /public/cv embebido (con fallback si el navegador no lo muestra).
 */
const CVViewerModal = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const { isOpen, closeCV } = useCV();
  const [tab, setTab] = useState('interactive');
  const printFrameRef = useRef(null);
  const docRef = useRef(null);
  const { cvFiles } = useContent();
  const asset = useAsset();
  const editor = useEditor();
  const pdfUrl = asset(cvFiles[lang]);

  // Imprime siempre el PDF oficial cargándolo en un iframe oculto (mismo origen).
  // Si el navegador no lo permite (p. ej. Safari iOS), abre el PDF en una pestaña nueva.
  const onPrint = () => {
    const fallback = () => window.open(pdfUrl, '_blank', 'noopener');
    try {
      printFrameRef.current?.remove();
      const frame = document.createElement('iframe');
      frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
      frame.src = pdfUrl;
      frame.onload = () => {
        try {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        } catch {
          fallback();
        }
      };
      document.body.appendChild(frame);
      printFrameRef.current = frame;
    } catch {
      fallback();
    }
  };

  const title = (
    <div className="flex min-w-0 items-center gap-3">
      <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/30 bg-canvas text-accent sm:grid">
        <LuFileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 id="cv-modal-title" className="truncate text-base font-light text-accent">
          {t('cv.title')}
        </h2>
        <p className="hidden truncate text-xs text-muted md:block">{t('cv.subtitle')}</p>
      </div>
    </div>
  );

  const actions = (
    <div className="flex items-center gap-1.5">
      <a href={pdfUrl} download className="btn-primary !px-3 !py-2 text-xs">
        <LuDownload className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t('cv.download')}</span>
      </a>
      <button type="button" onClick={onPrint} className="btn-ghost hidden !px-3 !py-2 text-xs sm:inline-flex" title={t('cv.print')}>
        <LuPrinter className="h-4 w-4" aria-hidden="true" />
        <span className="hidden md:inline">{t('cv.print')}</span>
      </button>
      <a
        href={pdfUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-ghost !px-3 !py-2 text-xs"
        title={t('cv.openTab')}
        aria-label={t('cv.openTab')}
      >
        <LuExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={closeCV} labelledBy="cv-modal-title" size="max-w-5xl" title={title} headerActions={actions}>
      <div className="sticky top-0 z-10 flex justify-center border-b border-line/10 bg-surface/95 px-4 py-2 backdrop-blur">
        <div className="segmented" role="group" aria-label={t('cv.title')}>
          <button type="button" aria-pressed={tab === 'interactive'} onClick={() => setTab('interactive')} className="!px-3 !py-1.5 !normal-case !text-xs">
            {t('cv.tabInteractive')}
          </button>
          <button type="button" aria-pressed={tab === 'pdf'} onClick={() => setTab('pdf')} className="!px-3 !py-1.5 !normal-case !text-xs">
            {t('cv.tabPdf')}
          </button>
        </div>
      </div>

      {editor?.editing && (
        <div className="flex flex-wrap items-center justify-center gap-2 border-b border-line/10 px-4 py-3" data-admin-ui>
          <AdminButton icon={LuFileUp} onClick={() => editor.upload('cv', { lang: 'es' })}>
            {t('admin.replaceCv', { lang: 'ES' })}
          </AdminButton>
          <AdminButton icon={LuFileUp} onClick={() => editor.upload('cv', { lang: 'en' })}>
            {t('admin.replaceCv', { lang: 'EN' })}
          </AdminButton>
          <AdminButton
            icon={LuSparkles}
            onClick={() => {
              setTab('interactive');
              setTimeout(() => printNode(docRef.current?.firstElementChild), 50);
            }}
          >
            {t('admin.generateCv')}
          </AdminButton>
        </div>
      )}

      {tab === 'interactive' ? (
        <div className="bg-slate-100 p-0 sm:p-6">
          <div ref={docRef} className="overflow-hidden shadow-xl sm:rounded-lg">
            <CVDocument lang={lang} />
          </div>
        </div>
      ) : (
        <div className="flex h-[75vh] flex-col bg-slate-100">
          {/* Muchos navegadores móviles no incrustan PDFs: se ofrece abrirlo directamente. */}
          <p className="border-b border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600 lg:hidden">
            {t('cv.pdfFallback')}{' '}
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-amber-800 underline">
              {t('cv.openTab')}
            </a>
          </p>
          <iframe src={`${pdfUrl}#view=FitH`} title={t('cv.title')} className="min-h-0 w-full flex-1" />
        </div>
      )}
    </Modal>
  );
};

export default CVViewerModal;
