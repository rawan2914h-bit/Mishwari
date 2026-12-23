// أيقونات بسيطة بـ SVG (مرسومة بنفس فكرة أيقونات Figma: خط ٢ بكسل، زوايا دائرية).
// تقدرون تستبدلونها بالأيقونات المصدّرة من Figma بنفس الأسماء.
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

export const HomeIcon = () => (
  <svg {...base}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h5v-6h4v6h5V9.5" /></svg>
);
export const CalendarIcon = () => (
  <svg {...base}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17h2" /></svg>
);
export const BellIcon = () => (
  <svg {...base}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15Z" /><path d="M10 20.5a2.2 2.2 0 0 0 4 0" /></svg>
);
export const GearIcon = () => (
  <svg {...base}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>
);
export const MoonIcon = () => (
  <svg {...base}><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" fill="currentColor" stroke="none" /></svg>
);
export const SunIcon = () => (
  <svg {...base}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const BusIcon = () => (
  <svg {...base} width="18" height="18"><rect x="4" y="3" width="16" height="14" rx="3" fill="currentColor" stroke="none" /><rect x="6.5" y="5.5" width="11" height="5" rx="1" fill="#fff" stroke="none" /><circle cx="8" cy="19.5" r="1.5" fill="currentColor" stroke="none" /><circle cx="16" cy="19.5" r="1.5" fill="currentColor" stroke="none" /></svg>
);

// Phase 4 fix 2: سهم يوضح إن صف الرحلة يفتح التفاصيل (يتجه لليسار في الواجهة العربية)
export const ChevronStartIcon = () => (
  <svg {...base} width="20" height="20"><path d="M14.5 6 8.5 12l6 6" /></svg>
);
export const WalkIcon = () => (
  <svg {...base}><circle cx="13" cy="4.5" r="1.8" /><path d="M10 21l2-6 2.5 2.5V21" /><path d="M9 10.5 11.5 8h2.5l2 3.5 2.5 1" /><path d="M11.5 8 10 14l-3 1.5" /></svg>
);
export const SoundIcon = () => (
  <svg {...base}><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
);
export const VibrateIcon = () => (
  <svg {...base}><rect x="8" y="4" width="8" height="16" rx="2" /><path d="M4 9v6M20 9v6M2 11v2M22 11v2" /></svg>
);
export const VoiceIcon = () => (
  <svg {...base}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
);
// باص ملون (للشعار ومسار الباص): جسم + نوافذ + عجلات، يتلون بـ currentColor
export const BusSolidIcon = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect x="4" y="4" width="24" height="20" rx="5" fill="currentColor" />
    <rect x="7" y="7.5" width="8" height="7" rx="1.5" fill="#fff" opacity=".92" />
    <rect x="17" y="7.5" width="8" height="7" rx="1.5" fill="#fff" opacity=".92" />
    <rect x="6.5" y="18" width="4" height="2.5" rx="1.2" fill="#FFD66B" />
    <rect x="21.5" y="18" width="4" height="2.5" rx="1.2" fill="#FFD66B" />
    <circle cx="10" cy="26" r="2.6" fill="#1E2A2E" /><circle cx="22" cy="26" r="2.6" fill="#1E2A2E" />
  </svg>
);
export const PinIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="currentColor" /><circle cx="12" cy="10" r="2.6" fill="#fff" />
  </svg>
);
