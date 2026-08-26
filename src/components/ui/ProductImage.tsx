import { ReactNode } from "react";
import { IconFamily } from "@/lib/data/categories";

/**
 * Illustrative placeholder — no real Lifting365 product photography is
 * connected in this POC. Renders a detailed, category-accurate technical
 * illustration (not a photo) so the demo looks premium while never
 * implying a real product photo exists.
 */
export function ProductImage({
  iconFamily = "hoist",
  seedId = iconFamily,
  className = "",
}: {
  iconFamily?: IconFamily;
  /** Unique per rendered instance (e.g. product id) so gradient <defs> IDs never collide on a page with many cards. */
  seedId?: string;
  className?: string;
}) {
  const uid = sanitize(seedId);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-surface-muted to-surface ${className}`}
      role="img"
      aria-label="Illustrative product rendering — demo data, not real product photography"
    >
      <svg viewBox="0 0 96 96" className="h-[72%] w-[72%] drop-shadow-sm">
        <defs>
          <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#eef1f5" />
            <stop offset="45%" stopColor="#c3ccd6" />
            <stop offset="100%" stopColor="#8b94a3" />
          </linearGradient>
          <linearGradient id={`steel-dark-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a8b1bd" />
            <stop offset="100%" stopColor="#5b6472" />
          </linearGradient>
          <linearGradient id={`orange-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdba74" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2530a" />
          </linearGradient>
          <radialGradient id={`shadow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0b1220" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0b1220" stopOpacity="0" />
          </radialGradient>
        </defs>
        {ICONS[iconFamily](uid)}
      </svg>
    </div>
  );
}

function sanitize(id: string) {
  return id.replace(/[^a-zA-Z0-9-]/g, "");
}

type IconRenderer = (uid: string) => ReactNode;

const ICONS: Record<IconFamily, IconRenderer> = {
  hoist: (uid) => (
    <>
      <ellipse cx="48" cy="86" rx="26" ry="5" fill={`url(#shadow-${uid})`} />
      {/* suspension hook */}
      <path
        d="M48 8v9M40 17a8 8 0 0 1 16 0v3"
        fill="none"
        stroke={`url(#steel-dark-${uid})`}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* gear housing body */}
      <path
        d="M32 20h32l4 10-3 20H31l-3-20 4-10Z"
        fill={`url(#steel-${uid})`}
        stroke="#5b6472"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M35 24h26" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
      {/* hand wheel */}
      <circle cx="24" cy="34" r="8" fill={`url(#steel-dark-${uid})`} stroke="#3f4753" strokeWidth="1.5" />
      <circle cx="24" cy="34" r="3" fill="#2a303a" />
      {/* rib lines */}
      <path d="M34 30h26M33 36h28M34 42h26" stroke="#5b6472" strokeWidth="1.2" opacity="0.5" />
      {/* load chain */}
      <path
        d="M48 50v8m0 6v8m0 6v6"
        stroke="#4b5563"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="7 5"
      />
      {/* bottom hook */}
      <path
        d="M48 78v4a9 9 0 0 0 9 9c4 0 6-2.5 6-6"
        fill="none"
        stroke={`url(#orange-${uid})`}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),

  winch: (uid) => (
    <>
      <ellipse cx="48" cy="82" rx="30" ry="5" fill={`url(#shadow-${uid})`} />
      {/* base plate */}
      <rect x="14" y="66" width="68" height="10" rx="2.5" fill={`url(#steel-dark-${uid})`} stroke="#3f4753" strokeWidth="1.2" />
      <circle cx="22" cy="71" r="2" fill="#2a303a" />
      <circle cx="74" cy="71" r="2" fill="#2a303a" />
      {/* drum housing */}
      <rect x="18" y="30" width="46" height="38" rx="6" fill={`url(#steel-${uid})`} stroke="#5b6472" strokeWidth="1.5" />
      <path d="M22 36h38" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
      {/* spooled cable texture */}
      <path
        d="M26 46h34M26 52h34M26 58h34"
        stroke="#3f4753"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* motor box */}
      <rect x="66" y="38" width="16" height="20" rx="3" fill={`url(#steel-dark-${uid})`} stroke="#3f4753" strokeWidth="1.2" />
      {/* cable + hook */}
      <path d="M64 48h10" stroke="#4b5563" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M82 48c6 0 8 4 8 8s-3 6-6 6"
        fill="none"
        stroke={`url(#orange-${uid})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </>
  ),

  sling: (uid) => (
    <>
      <ellipse cx="48" cy="88" rx="28" ry="4.5" fill={`url(#shadow-${uid})`} />
      {/* master link */}
      <ellipse cx="48" cy="16" rx="9" ry="7" fill="none" stroke={`url(#steel-dark-${uid})`} strokeWidth="4.5" />
      {/* left leg */}
      <path d="M42 21 24 46" stroke={`url(#steel-${uid})`} strokeWidth="5" strokeLinecap="round" />
      <circle cx="24" cy="46" r="4" fill={`url(#steel-dark-${uid})`} />
      <path
        d="M24 50v6a8 8 0 0 0 8 8h3"
        fill="none"
        stroke={`url(#orange-${uid})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* right leg */}
      <path d="M54 21l18 25" stroke={`url(#steel-${uid})`} strokeWidth="5" strokeLinecap="round" />
      <circle cx="72" cy="46" r="4" fill={`url(#steel-dark-${uid})`} />
      <path
        d="M72 50v6a8 8 0 0 1-8 8h-3"
        fill="none"
        stroke={`url(#orange-${uid})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* chain link texture on legs */}
      <circle cx="35" cy="32" r="2.2" fill="#5b6472" />
      <circle cx="61" cy="32" r="2.2" fill="#5b6472" />
    </>
  ),

  clamp: (uid) => (
    <>
      <ellipse cx="48" cy="82" rx="28" ry="4.5" fill={`url(#shadow-${uid})`} />
      {/* clamped plate */}
      <rect x="30" y="40" width="36" height="14" rx="2" fill={`url(#steel-dark-${uid})`} opacity="0.5" />
      {/* clamp body */}
      <path
        d="M26 30h10v10h-6v14h6v10H26a4 4 0 0 1-4-4V34a4 4 0 0 1 4-4Z"
        fill={`url(#steel-${uid})`}
        stroke="#5b6472"
        strokeWidth="1.5"
      />
      <path
        d="M70 30H60v10h6v14h-6v10h10a4 4 0 0 0 4-4V34a4 4 0 0 0-4-4Z"
        fill={`url(#steel-${uid})`}
        stroke="#5b6472"
        strokeWidth="1.5"
      />
      {/* jaw pads */}
      <rect x="34" y="42" width="6" height="10" rx="1.5" fill={`url(#orange-${uid})`} />
      <rect x="56" y="42" width="6" height="10" rx="1.5" fill={`url(#orange-${uid})`} />
      {/* top lifting eye */}
      <circle cx="48" cy="22" r="6" fill="none" stroke={`url(#steel-dark-${uid})`} strokeWidth="4" />
      <path d="M48 28v6" stroke="#5b6472" strokeWidth="3" />
      {/* adjustment screw handle */}
      <path d="M18 47h8M70 47h8" stroke={`url(#orange-${uid})`} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),

  jack: (uid) => (
    <>
      <ellipse cx="48" cy="86" rx="28" ry="4.5" fill={`url(#shadow-${uid})`} />
      {/* base */}
      <path d="M20 74h56l-6 10H26l-6-10Z" fill={`url(#steel-dark-${uid})`} stroke="#3f4753" strokeWidth="1.2" />
      {/* cylinder body */}
      <rect x="38" y="30" width="20" height="44" rx="3" fill={`url(#steel-${uid})`} stroke="#5b6472" strokeWidth="1.5" />
      <path d="M41 34v36" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      {/* ram lines */}
      <path d="M41 40h14M41 46h14" stroke="#5b6472" strokeWidth="1.2" opacity="0.5" />
      {/* piston rod */}
      <rect x="43" y="14" width="10" height="18" rx="2" fill={`url(#steel-dark-${uid})`} />
      {/* saddle */}
      <path d="M34 14h28l-4 6H38l-4-6Z" fill={`url(#orange-${uid})`} />
      {/* handle socket */}
      <circle cx="62" cy="52" r="3.5" fill="#2a303a" />
    </>
  ),

  festoon: (uid) => (
    <>
      <ellipse cx="48" cy="80" rx="30" ry="4.5" fill={`url(#shadow-${uid})`} />
      {/* rail */}
      <rect x="10" y="18" width="76" height="8" rx="3" fill={`url(#steel-dark-${uid})`} stroke="#3f4753" strokeWidth="1" />
      {/* trolleys */}
      {[22, 48, 74].map((cx, i) => (
        <g key={cx}>
          <rect x={cx - 7} y="26" width="14" height="8" rx="2" fill={`url(#steel-${uid})`} stroke="#5b6472" strokeWidth="1" />
          <circle cx={cx - 4} cy="35" r="2" fill="#3f4753" />
          <circle cx={cx + 4} cy="35" r="2" fill="#3f4753" />
          <path
            d={`M${cx} 34v${18 + i * 8}`}
            stroke={`url(#orange-${uid})`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1 6"
          />
        </g>
      ))}
      <path d="M22 60q26 14 52 0" fill="none" stroke="#5b6472" strokeWidth="2" opacity="0.5" />
    </>
  ),
};
