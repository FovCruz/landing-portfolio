import React from 'react';
import { useTranslation } from 'react-i18next';
import { LuCalendarDays, LuDownload, LuEye, LuImagePlus, LuUserCog } from 'react-icons/lu';
import { useCV, usePreferences } from '../context/AppContext';
import { useAsset, useContent, useEditor } from '../context/ContentContext';
import { AdminButton, Editable } from './edit/Editable';

/**
 * Sistema orbital: cada anillo tiene inclinación (tilt), caída (lean) y radio relativo a --R.
 * Cada esfera tiene su material, tamaño y desfase; el `delay` negativo la reparte en la órbita.
 */
const RINGS = [
  {
    tilt: '-16deg', lean: '73deg', r: 1, dur: 19,
    spheres: [
      { mat: 'pearl', s: '1.55rem', phase: 0 },
      { mat: 'glass', s: '2.6rem', phase: 0.5 },
    ],
  },
  {
    tilt: '22deg', lean: '77deg', r: 0.9, dur: 26,
    spheres: [
      { mat: 'gold', s: '1.05rem', phase: 0.15 },
      { mat: 'chrome', s: '0.75rem', phase: 0.62 },
    ],
  },
  {
    tilt: '58deg', lean: '71deg', r: 1.1, dur: 34,
    spheres: [
      { mat: 'glass', s: '1.35rem', phase: 0.3 },
      { mat: 'pearl', s: '0.62rem', phase: 0.72 },
      { mat: 'gold', s: '0.5rem', phase: 0.9 },
    ],
  },
];

/**
 * La foto ocupa el 80 % de la escena (inset 10 %): 224 px en móvil, 256 px en sm y 320 px en lg.
 * --R es la mitad de la escena; las órbitas (0,9R–1,1R) quedan siempre por fuera de la foto (0,8R)
 * y su ancho total (~2,2R + esfera) cabe en 350 px de contenido a 390 px de pantalla.
 */
const OrbitPortrait = ({ alt, src }) => (
  <div
    className="orbit-scene mx-auto aspect-square w-[17.5rem] [--R:8.75rem] sm:w-[20rem] sm:[--R:10rem] lg:w-[25rem] lg:[--R:12.5rem]"
  >
    <div className="orbit-rig">
      <div className="orbit-photo overflow-hidden border border-accent/30 p-1.5">
        <img src={src} alt={alt} className="h-full w-full rounded-full object-cover" />
      </div>
      {RINGS.map((ring, ri) => (
        <div
          key={ring.tilt}
          className="orbit-ring"
          style={{ '--tilt': ring.tilt, '--lean': ring.lean, '--r': `calc(var(--R) * ${ring.r})`, '--dur': `${ring.dur}s` }}
          aria-hidden="true"
        >
          {ri === 0 && <span className="orbit-ring__path" />}
          {ring.spheres.map((sphere) => (
            <div key={sphere.phase} className="orbit-carrier" style={{ '--delay': `${-sphere.phase * ring.dur}s` }}>
              <div className="orbit-arm">
                <span className={`sphere sphere--${sphere.mat}`} style={{ '--s': sphere.s }} />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

const HomeSection = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const { openCV } = useCV();
  const { profile, contact, cvFiles } = useContent();
  const asset = useAsset();
  const editor = useEditor();
  const cvUrl = asset(cvFiles[lang]);

  return (
    <section
      id="inicio"
      data-z-section="inicio"
      aria-labelledby="inicio-title"
      className="relative flex min-h-screen flex-col justify-center pb-16 pt-28 sm:pb-20 sm:pt-32"
    >
      <div className="container-page grid flex-1 items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
        <div data-z-item className="order-2 text-center lg:order-1 lg:text-left">
          <AdminButton icon={LuUserCog} onClick={() => editor.edit('profile')} className="mb-6">
            {t('admin.editProfile')}
          </AdminButton>
          <Editable path="profile.greeting" as="p" className="font-display text-lg font-light tracking-[0.06em] text-accent/80 sm:text-xl" />

          <h1 id="inicio-title" className="mt-2 text-[2.6rem] font-extralight leading-[1.02] tracking-[-0.02em] text-accent sm:text-6xl xl:text-7xl">
            <Editable path="profile.name" />
          </h1>

          <Editable
            path="profile.title"
            as="p"
            className="mx-auto mt-6 block max-w-xl text-base font-light leading-snug tracking-wide text-champagne sm:text-lg lg:mx-0"
          />

          <span className="mx-auto mt-7 block h-px w-24 bg-gradient-to-r from-accent/70 to-transparent lg:mx-0" aria-hidden="true" />

          <div className="mx-auto mt-7 max-w-xl space-y-4 text-[0.98rem] font-light leading-relaxed text-muted sm:text-base lg:mx-0">
            {profile.intro.map((paragraph, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <Editable key={i} path={['profile', 'intro', i]} as="p" multiline className="block" />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
            <button type="button" onClick={openCV} className="btn-primary">
              <LuEye className="h-4 w-4" aria-hidden="true" />
              {t('hero.viewCV')}
            </button>
            <a href={cvUrl} download className="btn-primary">
              <LuDownload className="h-4 w-4" aria-hidden="true" />
              {t('hero.downloadCV')}
            </a>
            <a href={contact.calendar} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <LuCalendarDays className="h-4 w-4" aria-hidden="true" />
              {t('hero.book')}
            </a>
          </div>
        </div>

        <div data-z-item className="order-1 lg:order-2">
          <OrbitPortrait alt={t('hero.photoAlt')} src={asset(profile.photo)} />
          <div className="mt-4 flex justify-center">
            <AdminButton icon={LuImagePlus} onClick={() => editor.upload('photo')}>
              {t('admin.changePhoto')}
            </AdminButton>
          </div>
        </div>
      </div>

    </section>
  );
};

export default HomeSection;
