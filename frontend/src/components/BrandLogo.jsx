import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Shared by Navbar and Footer. Scoped under .fc-shell so only the navbar and
 * footer pick up the new typography; the rest of the app is unaffected.
 */
export const SHELL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400..700&display=swap');

.fc-shell { font-family: 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; }
.fc-shell .fc-display {
  font-family: 'Bricolage Grotesque', 'Instrument Sans', system-ui, sans-serif;
  font-weight: 700;
  letter-spacing: -0.028em;
}

@keyframes fc-drop-in {
  from { opacity: 0; transform: translateY(-10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fc-drop-in { animation: fc-drop-in 0.25s cubic-bezier(0.22, 1, 0.36, 1); }

@media (prefers-reduced-motion: reduce) {
  .fc-drop-in { animation: none; }
}
`;

export const AUTH_CSS = `
@keyframes fc-in-left {
  from { opacity: 0; transform: translateX(-24px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes fc-in-right {
  from { opacity: 0; transform: translateX(24px); }
  to { opacity: 1; transform: translateX(0); }
}
@keyframes fc-zoom {
  from { transform: scale(1); }
  to { transform: scale(1.07); }
}
@keyframes fc-swing {
  0%, 100% { transform: rotate(-3.5deg); }
  50% { transform: rotate(-0.5deg); }
}
.fc-in-left { animation: fc-in-left 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.fc-in-right { animation: fc-in-right 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.fc-kenburns { animation: fc-zoom 18s ease-in-out infinite alternate; }
.fc-swing { transform-origin: 18px 14px; animation: fc-swing 7s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .fc-in-left, .fc-in-right, .fc-kenburns, .fc-swing { animation: none !important; }
}
`;

export default function BrandLogo({ tone = 'light', showTag = true, onClick }) {
  const dark = tone === 'dark';

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="FarmConnect home"
      className="group inline-flex items-center gap-3 shrink-0"
    >
      {/* Leaf-cornered mark: the corners swap on hover */}
      <span
        className={`flex h-10 w-10 items-center justify-center transition-[border-radius,background-color] duration-500 rounded-tl-[16px] rounded-br-[16px] rounded-tr-[5px] rounded-bl-[5px] group-hover:rounded-tl-[5px] group-hover:rounded-br-[5px] group-hover:rounded-tr-[16px] group-hover:rounded-bl-[16px] ${
          dark
            ? 'bg-[#2FBF7F] text-[#06281B]'
            : 'bg-[#176B45] text-white group-hover:bg-[#125537]'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[22px] w-[22px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21v-8" />
          <path d="M12 13c0-4 3-6.5 7-6.5 0 4-2.8 6.5-7 6.5z" />
          <path d="M12 15.5c0-3-2.3-5-5.5-5 0 3.2 2.1 5 5.5 5z" />
        </svg>
      </span>

      <span className="flex items-center gap-3">
        <span
          className={`fc-display text-[23px] leading-none whitespace-nowrap ${
            dark ? 'text-white' : 'text-[#17261F]'
          }`}
        >
          Farm<span className={dark ? 'text-[#7FE0B0]' : 'text-[#176B45]'}>Connect</span>
        </span>

        {showTag && (
          <span className="hidden xl:flex items-center gap-3">
            <span className={`h-5 w-px ${dark ? 'bg-white/25' : 'bg-[#D9E1DC]'}`} aria-hidden="true" />
            <span className={`text-xs font-semibold ${dark ? 'text-[#7FE0B0]' : 'text-[#176B45]'}`}>
              Direct
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}