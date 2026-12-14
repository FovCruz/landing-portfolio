import React from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import {
  LuActivity,
  LuBookOpen,
  LuBot,
  LuCalendarDays,
  LuCloud,
  LuCode,
  LuCpu,
  LuDatabase,
  LuFacebook,
  LuGauge,
  LuGithub,
  LuGlobe,
  LuInstagram,
  LuLayers,
  LuLink,
  LuLinkedin,
  LuMail,
  LuMonitorPlay,
  LuPhone,
  LuScale,
  LuShieldCheck,
  LuSparkles,
  LuTicket,
  LuTwitter,
  LuYoutube,
} from 'react-icons/lu';

/**
 * Mapea las claves de icono usadas en src/data/portfolioData.js a componentes.
 * Íconos Lucide vía react-icons/lu (sin dependencia extra) + WhatsApp de Font Awesome.
 */
const ICONS = {
  activity: LuActivity,
  book: LuBookOpen,
  bot: LuBot,
  calendar: LuCalendarDays,
  cloud: LuCloud,
  code: LuCode,
  cpu: LuCpu,
  database: LuDatabase,
  facebook: LuFacebook,
  gauge: LuGauge,
  github: LuGithub,
  globe: LuGlobe,
  instagram: LuInstagram,
  layers: LuLayers,
  link: LuLink,
  linkedin: LuLinkedin,
  mail: LuMail,
  monitor: LuMonitorPlay,
  phone: LuPhone,
  scale: LuScale,
  shield: LuShieldCheck,
  sparkles: LuSparkles,
  ticket: LuTicket,
  twitter: LuTwitter,
  youtube: LuYoutube,
  whatsapp: FaWhatsapp,
};

/** Claves disponibles (selector de iconos del modo administrador). */
export const ICON_NAMES = Object.keys(ICONS);

const Icon = ({ name, ...props }) => {
  const Component = ICONS[name] || LuSparkles;
  return <Component aria-hidden="true" focusable="false" {...props} />;
};

export default Icon;
