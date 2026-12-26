import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import {
  getEffectiveCardColors,
  getFoilById,
  getFontById,
  getFormatById,
  getPaletteById,
  getSealById,
} from '../data/catalog';
import { CardSide, InvitationCard, PlacedSticker } from '../types/invitation';
import { CardBackgroundArtwork, StickerArt, WaxSealEmblem } from './CardArtwork';
import { QrCodeSvg } from './QrCodeSvg';

interface LiveCardProps {
  card: InvitationCard;
  side?: CardSide;
  interactive?: boolean;
  compact?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onUpdateSticker?: (id: string, patch: Partial<PlacedSticker>) => void;
  onDeleteSticker?: (id: string) => void;
  onStampClick?: () => void;
  stampAnimating?: boolean;
  className?: string;
}

export function LiveCard({
  card,
  side = 'front',
  interactive = false,
  compact = false,
  selectedStickerId = null,
  onSelectSticker,
  onUpdateSticker,
  onDeleteSticker,
  onStampClick,
  stampAnimating = false,
  className = '',
}: LiveCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [dragging, setDragging] = useState<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const colors = getEffectiveCardColors(card);
  const palette = getPaletteById(card.paletteId);
  const font = getFontById(card.fontStyle);
  const seal = getSealById(card.sealColor);
  const foil = getFoilById(card.foilAccent);
  const format = getFormatById(card.format);

  useEffect(() => {
    setImgFailed(false);
  }, [colors.textureUrl]);

  const showRealImg = Boolean(colors.useRealTexture && colors.textureUrl && !imgFailed);

  const handlePointerDown = (e: React.PointerEvent, stk: PlacedSticker) => {
    if (!interactive || !onSelectSticker || !onUpdateSticker || side !== 'front') return;
    e.stopPropagation();
    onSelectSticker(stk.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging({
      id: stk.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: stk.x,
      origY: stk.y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !containerRef.current || !onUpdateSticker) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dxPct = ((e.clientX - dragging.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragging.startY) / rect.height) * 100;
    const nextX = Math.max(8, Math.min(92, dragging.origX + dxPct));
    const nextY = Math.max(8, Math.min(92, dragging.origY + dyPct));
    onUpdateSticker(dragging.id, { x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const selectedSticker = card.stickers.find((s) => s.id === selectedStickerId) ?? null;

  const photoFrameClass =
    card.photoShape === 'circle'
      ? 'rounded-full'
      : card.photoShape === 'arch'
      ? 'rounded-t-full rounded-b-sm'
      : 'rounded-lg';

  const aspectStyle = compact
    ? 'aspect-[3/4] w-full'
    : `w-full ${format.aspectClass}`;

  const isLandscape = card.format === 'landscape' && !compact;
  const isSquare = card.format === 'square' && !compact;

  const scheduleLines = card.schedule
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const kickerText = card.guestName.trim()
    ? `Hurmatli ${card.guestName.trim()}`
    : card.kicker;

  const baseTitleSize = compact
    ? 13
    : isLandscape
    ? 31
    : isSquare
    ? 32
    : 35;
  const scaledTitleSize = Math.round(baseTitleSize * (card.titleScale || 1));

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <div className={`perspective-1400 ${aspectStyle}`}>
        <div
          ref={containerRef}
          onClick={() => interactive && onSelectSticker?.(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: side === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)',
            touchAction: interactive && side === 'front' ? 'none' : 'auto',
          }}
        >
          {/* ================= FRONT FACE ================= */}
          <div
            className="absolute inset-0 backface-hidden overflow-hidden rounded-[3px] realistic-card-shadow select-none"
            style={{
              backgroundColor: colors.bg,
              color: colors.text,
            }}
          >
            {showRealImg ? (
              <>
                <img
                  src={colors.textureUrl}
                  alt="Taklifnoma qog‘oz foni"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: colors.isDark
                      ? 'radial-gradient(ellipse at center, rgba(16,24,24,0.34) 0%, rgba(16,24,24,0.08) 72%)'
                      : 'radial-gradient(ellipse at center, rgba(255,254,251,0.48) 0%, rgba(255,254,251,0.06) 72%)',
                  }}
                />
              </>
            ) : (
              <CardBackgroundArtwork
                templateId={card.templateId}
                frameStyle={card.frameStyle}
                palette={{ ...palette, border: foil.solid }}
              />
            )}

            <div
              className="absolute inset-0 pointer-events-none opacity-35"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 45%, rgba(0,0,0,0.05) 100%)',
              }}
              aria-hidden="true"
            />

            {/* Placed draggable stickers */}
            {card.stickers.map((stk) => {
              const isSelected = interactive && selectedStickerId === stk.id && side === 'front';
              const stickerPx = compact ? 22 : isLandscape ? 46 : 50;
              return (
                <div
                  key={stk.id}
                  onPointerDown={(e) => handlePointerDown(e, stk)}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${stk.x}%`,
                    top: `${stk.y}%`,
                    width: `${stickerPx}px`,
                    height: `${stickerPx}px`,
                    transform: `translate(-50%, -50%) scale(${stk.scale}) rotate(${stk.rotation}deg)`,
                    zIndex: isSelected ? 25 : 12,
                  }}
                  className={`absolute transition-opacity duration-150 ${
                    interactive ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#1B4D3E] ring-offset-2 ring-offset-transparent rounded-md'
                      : ''
                  }`}
                  title={interactive ? 'Siljitish uchun sudrang' : undefined}
                >
                  <StickerArt
                    type={stk.type}
                    color={stk.color || colors.accent}
                    accent={foil.solid}
                  />
                </div>
              );
            })}

            {/* Card Front Typography */}
            <div
              className={`relative z-10 h-full w-full flex flex-col justify-between ${
                compact
                  ? 'px-5 py-6'
                  : isLandscape
                  ? 'px-12 py-8'
                  : isSquare
                  ? 'px-10 py-9'
                  : 'px-11 py-13 sm:px-14 sm:py-15'
              } ${card.textAlign === 'center' ? 'items-center text-center' : 'items-start text-left'}`}
            >
              {/* Top Kicker / Personalized Guest Name */}
              <div className={compact ? 'mt-2' : isLandscape ? 'mt-2' : 'mt-9'}>
                <p
                  className={
                    compact
                      ? 'text-[6.5px] tracking-[0.06em]'
                      : 'text-[11px] sm:text-xs tracking-[0.09em] uppercase font-medium'
                  }
                  style={{ color: colors.muted }}
                >
                  {kickerText}
                </p>
                <div
                  className={`${compact ? 'w-6 my-1 h-px' : 'w-14 my-2.5 h-[1.5px]'} ${
                    card.textAlign === 'center' ? 'mx-auto' : ''
                  }`}
                  style={{ background: foil.gradientCss }}
                />
              </div>

              {/* Center Photo + Headline */}
              <div
                className={`w-full my-auto flex flex-col ${
                  card.textAlign === 'center' ? 'items-center' : 'items-start'
                } ${compact ? 'gap-1.5' : isLandscape ? 'gap-1.5' : 'gap-2.5'}`}
              >
                {card.photoDataUrl && (
                  <div
                    className={`overflow-hidden border-2 shadow-sm shrink-0 ${photoFrameClass} ${
                      compact ? 'w-11 h-12' : isLandscape ? 'w-18 h-18' : 'w-22 h-26'
                    }`}
                    style={{ borderColor: foil.solid }}
                  >
                    <img
                      src={card.photoDataUrl}
                      alt="Yuklangan surat"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <h2
                  className={`${font.displayClass} font-bold leading-[1.06] tracking-tight ${
                    colors.isDark && !card.textColorOverride ? 'foil-text' : ''
                  }`}
                  style={{
                    fontSize: `${scaledTitleSize}px`,
                    backgroundImage: colors.isDark && !card.textColorOverride ? foil.gradientCss : undefined,
                    color: colors.isDark && !card.textColorOverride ? 'transparent' : colors.text,
                    textWrap: 'balance',
                  }}
                >
                  {card.title || 'Taklifnoma'}
                </h2>

                <p
                  className={`${font.displayClass} font-semibold ${
                    compact ? 'text-[8.5px]' : 'text-lg sm:text-[20px]'
                  }`}
                  style={{ color: colors.accent }}
                >
                  {card.hosts}
                </p>

                {!compact && (
                  <p
                    className={`leading-relaxed max-w-[30ch] ${
                      isLandscape ? 'text-xs' : 'text-xs sm:text-[13px]'
                    }`}
                    style={{
                      color: colors.muted,
                      marginInline: card.textAlign === 'center' ? 'auto' : undefined,
                    }}
                  >
                    {card.message}
                  </p>
                )}

                <div className={compact ? 'pt-1' : isLandscape ? 'pt-1.5' : 'pt-2.5'}>
                  <p
                    className={`font-semibold tabular-nums ${
                      compact ? 'text-[6.5px]' : 'text-xs sm:text-[14px]'
                    }`}
                    style={{ color: colors.text }}
                  >
                    {card.date}
                    <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
                    {card.time}
                  </p>
                  <p
                    className={
                      compact ? 'text-[6px] mt-0.5 truncate max-w-[120px]' : 'text-xs mt-1'
                    }
                    style={{ color: colors.muted }}
                  >
                    {card.venue}
                  </p>
                </div>
              </div>

              {/* Bottom Note & Wax Seal */}
              <div
                className={`w-full flex flex-col ${
                  card.textAlign === 'center' ? 'items-center' : 'items-start'
                } ${compact ? 'gap-1' : 'gap-2'}`}
              >
                {!compact && card.note && (
                  <p
                    className="font-[family-name:var(--font-serif-cormorant)] italic text-xs sm:text-sm"
                    style={{ color: colors.muted }}
                  >
                    {card.note}
                  </p>
                )}

                {card.sealStamped ? (
                  <div className={stampAnimating ? 'animate-stamp' : ''}>
                    <WaxSealEmblem
                      seal={seal}
                      monogram={card.sealMonogram}
                      size={compact ? 22 : isLandscape ? 46 : 52}
                    />
                  </div>
                ) : interactive && !compact && onStampClick ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStampClick();
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium rounded border border-dashed transition-colors hover:opacity-100 opacity-85 whitespace-nowrap"
                    style={{
                      borderColor: foil.solid,
                      color: colors.accent,
                      backgroundColor: colors.isDark
                        ? 'rgba(255,255,255,0.06)'
                        : 'rgba(255,255,255,0.6)',
                    }}
                  >
                    Muhr bosish
                  </button>
                ) : (
                  <div className={compact ? 'h-4' : 'h-7'} />
                )}
              </div>
            </div>
          </div>

          {/* ================= BACK FACE ================= */}
          <div
            className="absolute inset-0 backface-hidden overflow-hidden rounded-[3px] realistic-card-shadow select-none"
            style={{
              backgroundColor: colors.bg,
              color: colors.text,
              transform: 'rotateY(180deg)',
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: colors.isDark
                  ? `radial-gradient(circle at 50% 25%, rgba(255,255,255,0.06), transparent 65%)`
                  : `radial-gradient(circle at 50% 25%, ${foil.solid}14, transparent 65%)`,
              }}
            />
            <div
              className="absolute inset-4 sm:inset-5 rounded-[2px] border pointer-events-none"
              style={{ borderColor: `${foil.solid}70` }}
            />
            <div
              className="absolute inset-5 sm:inset-6 rounded-[2px] border pointer-events-none"
              style={{ borderColor: `${foil.solid}30` }}
            />

            <div className={`relative z-10 h-full w-full flex flex-col justify-between items-center text-center ${
              compact ? 'px-5 py-6' : isLandscape ? 'px-12 py-8' : 'px-10 py-10 sm:px-12 sm:py-12'
            }`}>
              <div>
                <p
                  className={compact ? 'text-[6px] uppercase tracking-wider' : 'text-[11px] tracking-[0.12em] uppercase'}
                  style={{ color: colors.muted }}
                >
                  {card.hosts}
                </p>
                <h3
                  className={`${font.displayClass} mt-1 font-semibold ${compact ? 'text-[11px]' : 'text-xl sm:text-[24px]'}`}
                  style={{ color: colors.text }}
                >
                  {card.backHeading || 'Tadbir tafsilotlari'}
                </h3>
                <div
                  className="w-12 h-[1.5px] mx-auto mt-2.5"
                  style={{ background: foil.gradientCss }}
                />
              </div>

              <div className={`w-full max-w-xs my-auto ${compact ? 'space-y-1.5 text-[6px]' : 'space-y-3 text-sm'}`}>
                {scheduleLines.length > 0 && (
                  <div>
                    <p
                      className={compact ? 'uppercase font-semibold' : 'text-[10.5px] uppercase tracking-[0.12em] font-semibold mb-1'}
                      style={{ color: colors.accent }}
                    >
                      Dastur
                    </p>
                    <ul className={compact ? 'space-y-0.5' : 'space-y-1 text-xs tabular-nums'} style={{ color: colors.text }}>
                      {scheduleLines.slice(0, compact ? 2 : 4).map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {card.dressCode.trim() && !compact && (
                  <div className="pt-2.5 border-t" style={{ borderColor: `${foil.solid}30` }}>
                    <p
                      className="text-[10.5px] uppercase tracking-[0.12em] font-semibold mb-0.5"
                      style={{ color: colors.accent }}
                    >
                      Kiyinish uslubi
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: colors.muted }}>
                      {card.dressCode}
                    </p>
                  </div>
                )}

                {card.rsvpPhone.trim() && (
                  <div className={compact ? '' : 'pt-2.5 border-t'} style={{ borderColor: `${foil.solid}30` }}>
                    {!compact && (
                      <p
                        className="text-[10.5px] uppercase tracking-[0.12em] font-semibold mb-0.5"
                        style={{ color: colors.accent }}
                      >
                        Ma’lumot va tasdiqlash
                      </p>
                    )}
                    <p className={`${compact ? 'text-[6.5px]' : 'text-sm'} font-semibold tabular-nums`} style={{ color: colors.text }}>
                      {card.rsvpPhone}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-4">
                {card.showQr && card.locationUrl.trim() && !compact && (
                  <div className="flex flex-col items-center gap-1">
                    <QrCodeSvg value={card.locationUrl} size={64} />
                    <span className="text-[10px]" style={{ color: colors.muted }}>
                      Xarita kodi
                    </span>
                  </div>
                )}
                <div className="flex flex-col items-center gap-1.5">
                  <WaxSealEmblem seal={seal} monogram={card.sealMonogram} size={compact ? 22 : 46} />
                  {!compact && card.backNote.trim() && (
                    <p
                      className="font-[family-name:var(--font-serif-cormorant)] italic text-[11px] max-w-[20ch] leading-tight"
                      style={{ color: colors.muted }}
                    >
                      {card.backNote}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Sticker Inline Toolbar */}
      {interactive && !compact && side === 'front' && selectedSticker && onUpdateSticker && onDeleteSticker && (
        <div className="no-print mt-3 flex items-center gap-1.5 bg-white border border-[#1D2421]/14 rounded-lg px-2.5 py-1.5 shadow-md animate-pop-in">
          <button
            type="button"
            onClick={() =>
              onUpdateSticker(selectedSticker.id, {
                scale: Math.max(0.55, +(selectedSticker.scale - 0.15).toFixed(2)),
              })
            }
            className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] rounded transition-colors"
            title="Kichraytirish"
            aria-label="Kichraytirish"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSticker(selectedSticker.id, {
                scale: Math.min(2.0, +(selectedSticker.scale + 0.15).toFixed(2)),
              })
            }
            className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] rounded transition-colors"
            title="Kattalashtirish"
            aria-label="Kattalashtirish"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <span className="h-4 w-px bg-[#1D2421]/12 mx-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() =>
              onUpdateSticker(selectedSticker.id, { rotation: selectedSticker.rotation - 15 })
            }
            className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] rounded transition-colors"
            title="Chapga aylantirish"
            aria-label="Chapga aylantirish"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSticker(selectedSticker.id, { rotation: selectedSticker.rotation + 15 })
            }
            className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] rounded transition-colors"
            title="O‘ngga aylantirish"
            aria-label="O‘ngga aylantirish"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <span className="h-4 w-px bg-[#1D2421]/12 mx-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onDeleteSticker(selectedSticker.id)}
            className="p-2 text-[#8C2F39] hover:bg-[#8C2F39]/10 rounded transition-colors"
            title="Bezakni o‘chirish"
            aria-label="Bezakni o‘chirish"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
