import type { Priority, Status } from '../lib/issues';

const paths = {
  building: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-3h4v3" /></>,
  home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-8h6v8"/></>,
  shield: <><path d="m12 22 5-3c3-2 4-5 4-8V5l-9-3-9 3v6c0 3 1 6 4 8z"/><path d="m9 12 2 2 4-4"/></>,
  clipboard: <><rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="currentColor"/><path d="M9 11h6M9 15h6M9 19h4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 8a7.5 7.5 0 0 1 12.4-2L20 12M4 12l2.1 6a7.5 7.5 0 0 0 12.4-2"/></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="9" cy="18" r="2" fill="currentColor"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  dot: <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>,
  flag: <><path d="M5 21V4m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/></>,
};

export function Glyph({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">{paths[name]}</svg>;
}

const statusStyle = {
  Nowe: { color: 'bg-blue-50 text-blue-800 ring-blue-100', icon: 'dot' },
  'W realizacji': { color: 'bg-amber-50 text-amber-800 ring-amber-100', icon: 'clock' },
  Zakończone: { color: 'bg-emerald-50 text-emerald-800 ring-emerald-100', icon: 'check' },
} as const;

export function StatusTag({ status }: { status: Status }) {
  const style = statusStyle[status];
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${style.color}`}><Glyph name={style.icon} size={14} />{status}</span>;
}

const priorityStyle = {
  Niski: 'text-slate-600',
  Normalny: 'text-slate-600',
  Wysoki: 'text-rose-700',
};

export function PriorityTag({ priority }: { priority: Priority }) {
  return <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${priorityStyle[priority]}`}><Glyph name="flag" size={14} />{priority} priorytet</span>;
}
