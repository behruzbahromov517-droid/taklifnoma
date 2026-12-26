import { FrameStyle, PaletteTheme, SealColorOption, StickerType, TemplateId } from '../types/invitation';

interface StickerArtProps {
  type: StickerType;
  color: string;
  accent?: string;
  className?: string;
}

export function StickerArt({ type, color, accent = '#B08942', className = 'w-full h-full' }: StickerArtProps) {
  switch (type) {
    case 'ring':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="36" r="15" stroke={color} strokeWidth="2.8" />
          <circle cx="40" cy="36" r="15" stroke={accent} strokeWidth="2.8" />
          <path d="M24 21L28 14L24 10L20 14L24 21Z" fill={accent} />
          <path d="M40 21L43 16L40 13L37 16L40 21Z" stroke={color} strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="18" r="9" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="45" cy="27" r="9" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="40" cy="43" r="9" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="24" cy="43" r="9" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="19" cy="27" r="9" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
          <circle cx="32" cy="31" r="6" fill={accent} />
          <circle cx="32" cy="31" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
        </svg>
      );
    case 'tulip':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 34V56" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 48C23 47 18 40 19 33C26 35 30 41 32 48Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.6" />
          <path d="M32 45C41 44 46 38 45 31C38 33 34 39 32 45Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.6" />
          <path d="M21 20C21 29 25 35 32 35C39 35 43 29 43 20C43 16 39 11 36 16L32 9L28 16C25 11 21 16 21 20Z" fill={accent} fillOpacity="0.85" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 8L37.8 24.2L54 30L37.8 35.8L32 52L26.2 35.8L10 30L26.2 24.2L32 8Z"
            fill={accent}
            fillOpacity="0.88"
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="14" r="2.2" fill={color} />
          <circle cx="15" cy="47" r="2" fill={color} />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="34" width="36" height="18" rx="3" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="2" />
          <path d="M14 41C19 45 24 37 32 41C40 45 45 37 50 41" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="20" y="23" width="24" height="11" rx="2" fill={accent} fillOpacity="0.28" stroke={color} strokeWidth="1.8" />
          <path d="M32 13V23" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M32 7C34.5 10 35 12 32 13.5C29 12 29.5 10 32 7Z" fill={accent} />
          <path d="M25 16V23M39 16V23" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="25" cy="13.5" r="2" fill={accent} />
          <circle cx="39" cy="13.5" r="2" fill={accent} />
          <path d="M10 54H54" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'cap':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 14L56 26L32 38L8 26L32 14Z" fill={color} fillOpacity="0.88" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M18 32V44C18 48 24 51 32 51C40 51 46 48 46 44V32" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2" />
          <path d="M52 28V43" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="52" cy="45" r="3" fill={accent} />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 53C32 53 11 39 11 23C11 16 16.5 11 23 11C27.2 11 30.2 13.2 32 16.4C33.8 13.2 36.8 11 41 11C47.5 11 53 16 53 23C53 39 32 53 32 53Z"
            fill={accent}
            fillOpacity="0.72"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 21C22 18.8 23.8 17 26 17" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
        </svg>
      );
    case 'crescent':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M39 12C27.5 12 18 21.5 18 33C18 44.5 27.5 54 39 54C43.5 54 47.6 52.6 51 50.2C47.9 51.3 44.6 51.6 41.2 50.8C32.2 48.7 26.7 39.6 28.8 30.6C30.3 24.3 35.1 19.6 41.2 18.1C43.7 17.5 46.2 17.6 48.5 18.2C45.8 14.4 42.6 12 39 12Z"
            fill={accent}
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M44 26L46 31L51 32L47 35L48 40L44 37L40 40L41 35L37 32L42 31L44 26Z" fill={color} />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M14 52C20 38 31 24 50 12" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M23 38C18 31 19 23 27 21C29 29 27 35 23 38Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
          <path d="M31 29C27 21 29 14 37 13C38 21 36 26 31 29Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.6" />
          <path d="M31 37C39 39 45 36 47 28C39 27 34 31 31 37Z" fill={accent} fillOpacity="0.32" stroke={color} strokeWidth="1.6" />
          <path d="M39 26C46 27 51 24 53 17C46 16 42 20 39 26Z" fill={accent} fillOpacity="0.32" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 28C22 18 11 19 11 28C11 35 22 36 32 28Z" fill={accent} fillOpacity="0.35" stroke={color} strokeWidth="1.8" />
          <path d="M32 28C42 18 53 19 53 28C53 35 42 36 32 28Z" fill={accent} fillOpacity="0.35" stroke={color} strokeWidth="1.8" />
          <path d="M29 31L20 53L27 48L32 54L32 32" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M35 31L44 53L37 48L32 54L32 32" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="28" r="4.5" fill={accent} stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'teapot':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M18 32C18 22 46 22 46 32C46 44 41 51 32 51C23 51 18 44 18 32Z" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="2" />
          <path d="M23 23H41L39 17H25L23 23Z" fill={accent} fillOpacity="0.45" stroke={color} strokeWidth="1.8" />
          <circle cx="32" cy="14" r="2.8" fill={accent} stroke={color} strokeWidth="1.4" />
          <path d="M46 28C53 28 55 34 52 40C50 44 46 45 43 44" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 36C12 35 10 29 8 24C12 24 16 28 19 30" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 36C27 40 37 40 40 36" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.4" fill={accent} />
        </svg>
      );
    case 'rosette':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="16" y="16" width="32" height="32" transform="rotate(0 32 32)" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.12" />
          <rect x="16" y="16" width="32" height="32" transform="rotate(45 32 32)" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.14" />
          <circle cx="32" cy="32" r="10" stroke={color} strokeWidth="1.8" fill="none" />
          <circle cx="32" cy="32" r="4" fill={accent} />
        </svg>
      );
    case 'laurel':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M28 52C14 45 10 28 20 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M36 52C50 45 54 28 44 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="14" cy="35" rx="5" ry="2.6" transform="rotate(-35 14 35)" fill={accent} fillOpacity="0.55" stroke={color} strokeWidth="1.2" />
          <ellipse cx="15" cy="24" rx="5" ry="2.6" transform="rotate(-15 15 24)" fill={accent} fillOpacity="0.55" stroke={color} strokeWidth="1.2" />
          <ellipse cx="50" cy="35" rx="5" ry="2.6" transform="rotate(35 50 35)" fill={accent} fillOpacity="0.55" stroke={color} strokeWidth="1.2" />
          <ellipse cx="49" cy="24" rx="5" ry="2.6" transform="rotate(15 49 24)" fill={accent} fillOpacity="0.55" stroke={color} strokeWidth="1.2" />
          <circle cx="32" cy="52" r="2.6" fill={accent} />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M31 28C22 14 9 16 11 29C12 36 22 36 31 31Z" fill={accent} fillOpacity="0.4" stroke={color} strokeWidth="1.6" />
          <path d="M33 28C42 14 55 16 53 29C52 36 42 36 33 31Z" fill={accent} fillOpacity="0.4" stroke={color} strokeWidth="1.6" />
          <path d="M30 34C21 37 16 47 22 50C27 52 30 44 31 36Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.5" />
          <path d="M34 34C43 37 48 47 42 50C37 52 34 44 33 36Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="1.5" />
          <path d="M32 22V42" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M31 22L27 15M33 22L37 15" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M32 6V14" stroke={color} strokeWidth="2" />
          <path d="M25 14H39L42 19H22L25 14Z" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.8" />
          <path d="M22 19L19 36L24 50H40L45 36L42 19H22Z" fill={accent} fillOpacity="0.28" stroke={color} strokeWidth="1.8" />
          <path d="M32 19V50" stroke={color} strokeWidth="1.4" />
          <path d="M21 35H43" stroke={color} strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M22 50H42L38 55H26L22 50Z" fill={color} fillOpacity="0.45" stroke={color} strokeWidth="1.6" />
          <circle cx="32" cy="34" r="4" fill={accent} />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 45L15 20L26 32L32 15L38 32L49 20L53 45H11Z"
            fill={accent}
            fillOpacity="0.72"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="11" y="45" width="42" height="6" rx="1.5" fill={color} fillOpacity="0.32" stroke={color} strokeWidth="1.8" />
          <circle cx="15" cy="18" r="2.2" fill={color} />
          <circle cx="32" cy="13" r="2.5" fill={color} />
          <circle cx="49" cy="18" r="2.2" fill={color} />
        </svg>
      );
    default:
      return null;
  }
}

interface CardBackgroundProps {
  templateId: TemplateId;
  frameStyle: FrameStyle;
  palette: PaletteTheme;
}

export function CardBackgroundArtwork({ templateId, frameStyle, palette }: CardBackgroundProps) {
  const accent = palette.accent;
  const border = palette.border;
  const softStroke = palette.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(29,36,33,0.14)';

  return (
    <svg
      viewBox="0 0 600 800"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Subtle tonal corner washes */}
      <defs>
        <radialGradient id={`glow-${templateId}-${palette.id}`} cx="50%" cy="22%" r="72%">
          <stop offset="0%" stopColor={palette.isDark ? '#FFFFFF' : accent} stopOpacity={palette.isDark ? '0.07' : '0.04'} />
          <stop offset="100%" stopColor={palette.bg} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`sheen-${templateId}-${palette.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={border} stopOpacity="0.16" />
          <stop offset="50%" stopColor="transparent" stopOpacity="0" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.14" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill={palette.bg} />
      <rect width="600" height="800" fill={`url(#glow-${templateId}-${palette.id})`} />
      <rect width="600" height="800" fill={`url(#sheen-${templateId}-${palette.id})`} opacity="0.55" />

      {/* Template-specific ornamental motifs */}
      {templateId === 'botanical' && (
        <g stroke={accent} fill="none" opacity="0.72">
          {/* Top-left olive branch */}
          <path d="M18 155 C42 95, 86 52, 165 24" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="64" cy="78" rx="18" ry="8" transform="rotate(-48 64 78)" fill={accent} fillOpacity="0.18" strokeWidth="1.4" />
          <ellipse cx="92" cy="102" rx="16" ry="7" transform="rotate(-20 92 102)" fill={border} fillOpacity="0.22" stroke={border} strokeWidth="1.3" />
          <ellipse cx="110" cy="52" rx="17" ry="7" transform="rotate(-68 110 52)" fill={accent} fillOpacity="0.16" strokeWidth="1.3" />
          <ellipse cx="44" cy="118" rx="15" ry="7" transform="rotate(-70 44 118)" fill={accent} fillOpacity="0.18" strokeWidth="1.3" />
          <circle cx="145" cy="36" r="4" fill={border} stroke="none" />
          {/* Bottom-right olive branch */}
          <g transform="translate(600 800) rotate(180)">
            <path d="M18 155 C42 95, 86 52, 165 24" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="64" cy="78" rx="18" ry="8" transform="rotate(-48 64 78)" fill={accent} fillOpacity="0.18" strokeWidth="1.4" />
            <ellipse cx="92" cy="102" rx="16" ry="7" transform="rotate(-20 92 102)" fill={border} fillOpacity="0.22" stroke={border} strokeWidth="1.3" />
            <ellipse cx="110" cy="52" rx="17" ry="7" transform="rotate(-68 110 52)" fill={accent} fillOpacity="0.16" strokeWidth="1.3" />
            <ellipse cx="44" cy="118" rx="15" ry="7" transform="rotate(-70 44 118)" fill={accent} fillOpacity="0.18" strokeWidth="1.3" />
            <circle cx="145" cy="36" r="4" fill={border} stroke="none" />
          </g>
        </g>
      )}

      {templateId === 'samarkand' && (
        <g opacity="0.8">
          {/* Outer Samarkand tile band */}
          <rect x="20" y="20" width="560" height="760" fill="none" stroke={accent} strokeWidth="3.2" />
          <rect x="34" y="34" width="532" height="732" fill="none" stroke={border} strokeWidth="1.8" />
          {/* Geometric diamonds around border */}
          {[70, 140, 210, 280, 350, 420, 490, 530].map((x) => (
            <g key={`top-${x}`}>
              <polygon points={`${x},20 ${x + 8},27 ${x},34 ${x - 8},27`} fill={border} fillOpacity="0.7" />
              <polygon points={`${x},766 ${x + 8},773 ${x},780 ${x - 8},773`} fill={border} fillOpacity="0.7" />
            </g>
          ))}
          {[100, 190, 280, 370, 460, 550, 640, 710].map((y) => (
            <g key={`side-${y}`}>
              <polygon points={`20,${y} 27,${y + 8} 34,${y} 27,${y - 8}`} fill={accent} fillOpacity="0.65" />
              <polygon points={`566,${y} 573,${y + 8} 580,${y} 573,${y - 8}`} fill={accent} fillOpacity="0.65" />
            </g>
          ))}
          {/* Top ornamental rosette */}
          <g transform="translate(300 44)">
            <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" fill={palette.bg} stroke={border} strokeWidth="1.8" />
            <rect x="-7" y="-7" width="14" height="14" fill={accent} fillOpacity="0.8" />
          </g>
          <g transform="translate(300 756)">
            <rect x="-12" y="-12" width="24" height="24" transform="rotate(45)" fill={palette.bg} stroke={border} strokeWidth="1.8" />
            <rect x="-7" y="-7" width="14" height="14" fill={accent} fillOpacity="0.8" />
          </g>
        </g>
      )}

      {templateId === 'confetti' && (
        <g opacity="0.85">
          {/* Top celebration streamers & dots */}
          <path d="M55 28 C78 65, 42 84, 70 112" stroke={accent} strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.45" />
          <path d="M540 24 C515 62, 552 86, 520 118" stroke={border} strokeWidth="3.2" fill="none" strokeLinecap="round" opacity="0.55" />
          <circle cx="120" cy="48" r="7" fill={border} fillOpacity="0.65" />
          <circle cx="165" cy="30" r="4.5" fill={accent} fillOpacity="0.55" />
          <circle cx="442" cy="42" r="6" fill={accent} fillOpacity="0.48" />
          <circle cx="490" cy="64" r="4.5" fill={border} fillOpacity="0.7" />
          <polygon points="220,38 228,50 214,52" fill={border} fillOpacity="0.6" />
          <polygon points="390,32 399,42 385,46" fill={accent} fillOpacity="0.5" />
          {/* Bottom celebration scatter */}
          <circle cx="90" cy="738" r="6" fill={accent} fillOpacity="0.48" />
          <circle cx="145" cy="756" r="4.5" fill={border} fillOpacity="0.72" />
          <circle cx="458" cy="748" r="7" fill={border} fillOpacity="0.62" />
          <circle cx="512" cy="726" r="5" fill={accent} fillOpacity="0.5" />
          <path d="M40 760 C72 720, 96 742, 128 708" stroke={border} strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.45" />
          <path d="M472 770 C505 732, 532 746, 560 714" stroke={accent} strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.4" />
          <polygon points="300,746 306,758 294,758" fill={accent} fillOpacity="0.45" />
        </g>
      )}

      {templateId === 'artdeco' && (
        <g stroke={border} fill="none" opacity="0.82">
          <path d="M46 90 V46 H90" strokeWidth="2.4" />
          <path d="M58 106 V58 H106" strokeWidth="1.2" />
          <path d="M554 90 V46 H510" strokeWidth="2.4" />
          <path d="M542 106 V58 H494" strokeWidth="1.2" />
          <path d="M46 710 V754 H90" strokeWidth="2.4" />
          <path d="M58 694 V742 H106" strokeWidth="1.2" />
          <path d="M554 710 V754 H510" strokeWidth="2.4" />
          <path d="M542 694 V742 H494" strokeWidth="1.2" />
          {/* Top center sunburst chevrons */}
          <path d="M232 46 L300 72 L368 46" strokeWidth="1.4" />
          <path d="M256 46 L300 62 L344 46" strokeWidth="1.2" />
          <path d="M232 754 L300 728 L368 754" strokeWidth="1.4" />
          <path d="M256 754 L300 738 L344 754" strokeWidth="1.2" />
        </g>
      )}

      {templateId === 'blossom' && (
        <g opacity="0.84">
          {/* Spring almond branch top-left */}
          <path d="M0 165 C55 110, 125 65, 225 22" stroke="#6E5A4F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {[
            { cx: 56, cy: 112, r: 16 },
            { cx: 112, cy: 76, r: 19 },
            { cx: 168, cy: 48, r: 13 },
          ].map((b, i) => (
            <g key={`bl-tl-${i}`} transform={`translate(${b.cx} ${b.cy})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy={-b.r * 0.55}
                  rx={b.r * 0.38}
                  ry={b.r * 0.56}
                  transform={`rotate(${deg})`}
                  fill={accent}
                  fillOpacity="0.26"
                  stroke={accent}
                  strokeWidth="0.9"
                />
              ))}
              <circle r={b.r * 0.22} fill={border} />
            </g>
          ))}
          {/* Spring branch bottom-right */}
          <g transform="translate(600 800) rotate(180)">
            <path d="M0 165 C55 110, 125 65, 225 22" stroke="#6E5A4F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            {[
              { cx: 64, cy: 108, r: 17 },
              { cx: 122, cy: 70, r: 15 },
              { cx: 176, cy: 44, r: 12 },
            ].map((b, i) => (
              <g key={`bl-br-${i}`} transform={`translate(${b.cx} ${b.cy})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy={-b.r * 0.55}
                    rx={b.r * 0.38}
                    ry={b.r * 0.56}
                    transform={`rotate(${deg})`}
                    fill={accent}
                    fillOpacity="0.24"
                    stroke={accent}
                    strokeWidth="0.9"
                  />
                ))}
                <circle r={b.r * 0.22} fill={border} />
              </g>
            ))}
          </g>
        </g>
      )}

      {templateId === 'laurel' && (
        <g stroke={border} fill="none" opacity="0.72">
          <path d="M52 170 V60 H548 V170" strokeWidth="1.4" />
          <path d="M52 630 V740 H548 V630" strokeWidth="1.4" />
          {[90, 150, 210, 270, 330, 390, 450, 510].map((y) => (
            <g key={`lau-l-${y}`}>
              <ellipse cx="44" cy={y} rx="9" ry="4" transform={`rotate(-35 44 ${y})`} fill={border} fillOpacity="0.22" strokeWidth="1" />
              <ellipse cx="556" cy={y} rx="9" ry="4" transform={`rotate(35 556 ${y})`} fill={border} fillOpacity="0.22" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}

      {templateId === 'arch' && (
        <g fill="none">
          <path
            d="M44 748 V260 C44 125 162 46 300 46 C438 46 556 125 556 260 V748 Z"
            stroke={border}
            strokeWidth="2.2"
          />
          <path
            d="M58 734 V266 C58 140 170 62 300 62 C430 62 542 140 542 266 V734 Z"
            stroke={accent}
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
        </g>
      )}

      {/* Selected Frame Overlay */}
      {frameStyle === 'double' && (
        <g fill="none">
          <rect x="26" y="26" width="548" height="748" stroke={border} strokeWidth="1.8" opacity="0.82" />
          <rect x="36" y="36" width="528" height="728" stroke={softStroke} strokeWidth="1" />
        </g>
      )}

      {frameStyle === 'ornate' && (
        <g fill="none">
          <rect x="24" y="24" width="552" height="752" stroke={border} strokeWidth="2.2" opacity="0.85" />
          <rect x="38" y="38" width="524" height="724" stroke={accent} strokeWidth="1.2" opacity="0.55" strokeDasharray="8 6" />
          <path d="M24 58 L58 24 M542 24 L576 58 M24 742 L58 776 M542 776 L576 742" stroke={border} strokeWidth="1.8" />
        </g>
      )}

      {frameStyle === 'corners' && (
        <g fill="none" stroke={border} strokeWidth="2" opacity="0.85">
          <path d="M30 82 V30 H82" />
          <path d="M518 30 H570 V82" />
          <path d="M30 718 V770 H82" />
          <path d="M518 770 H570 V718" />
          <rect x="44" y="44" width="512" height="712" stroke={softStroke} strokeWidth="1" />
        </g>
      )}

      {frameStyle === 'arch' && templateId !== 'arch' && (
        <g fill="none">
          <path
            d="M44 748 V255 C44 122 162 44 300 44 C438 44 556 122 556 255 V748 Z"
            stroke={border}
            strokeWidth="2"
            opacity="0.85"
          />
          <path
            d="M56 736 V262 C56 138 168 58 300 58 C432 58 544 138 544 262 V736 Z"
            stroke={softStroke}
            strokeWidth="1"
          />
        </g>
      )}

      {frameStyle === 'scallop' && (
        <rect
          x="30"
          y="30"
          width="540"
          height="740"
          rx="42"
          fill="none"
          stroke={border}
          strokeWidth="2"
          strokeDasharray="10 5"
          opacity="0.78"
        />
      )}

      {frameStyle === 'minimal' && (
        <rect x="34" y="34" width="532" height="732" fill="none" stroke={softStroke} strokeWidth="1.2" />
      )}
    </svg>
  );
}

interface WaxSealProps {
  seal: SealColorOption;
  monogram: string;
  size?: number;
  className?: string;
}

export function WaxSealEmblem({ seal, monogram, size = 68, className = '' }: WaxSealProps) {
  const displayMono = (monogram || 'T').trim().slice(0, 3).toUpperCase();
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md" aria-hidden="true">
        <defs>
          <radialGradient id={`wax-${seal.id}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor={seal.highlight} />
            <stop offset="68%" stopColor={seal.fill} />
            <stop offset="100%" stopColor={seal.shadow} />
          </radialGradient>
        </defs>
        {/* Organic scalloped wax blob */}
        <path
          d="M50 5 C61 3, 72 8, 80 16 C89 24, 96 35, 95 48 C94 61, 90 73, 81 82 C72 91, 61 96, 48 95 C35 94, 24 89, 16 80 C8 71, 3 59, 5 46 C7 33, 12 22, 21 15 C30 8, 39 7, 50 5 Z"
          fill={`url(#wax-${seal.id})`}
        />
        <circle cx="50" cy="50" r="34" fill="none" stroke={seal.shadow} strokeWidth="2.5" opacity="0.45" />
        <circle cx="50" cy="50" r="31.5" fill="none" stroke={seal.highlight} strokeWidth="1.2" opacity="0.55" />
      </svg>
      <span
        className="absolute font-[family-name:var(--font-display)] font-semibold tracking-wider leading-none"
        style={{
          color: seal.text,
          fontSize: size * (displayMono.length > 2 ? 0.24 : 0.3),
          textShadow: '0 1px 1px rgba(0,0,0,0.28)',
        }}
      >
        {displayMono}
      </span>
    </div>
  );
}
