import { useState } from 'react';
import { Download, FlipHorizontal2, Mail, MailOpen, Stamp } from 'lucide-react';
import {
  DESK_SURFACES,
  ENVELOPE_LINERS,
  getDeskById,
  getPaletteById,
  getSealById,
} from '../data/catalog';
import { CardSide, DeskSurfaceId, EnvelopeLinerId, InvitationCard } from '../types/invitation';
import { WaxSealEmblem } from './CardArtwork';
import { LiveCard } from './LiveCard';

interface EnvelopePreviewProps {
  card: InvitationCard;
  onChangeLiner: (liner: EnvelopeLinerId) => void;
  onChangeDesk: (desk: DeskSurfaceId) => void;
  onStampSeal: () => void;
  onToggleEnvelopeSound: (opening: boolean) => void;
  onDownload: () => void;
  onEditCard: () => void;
}

export function EnvelopePreview({
  card,
  onChangeLiner,
  onChangeDesk,
  onStampSeal,
  onToggleEnvelopeSound,
  onDownload,
  onEditCard,
}: EnvelopePreviewProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [cardOut, setCardOut] = useState(true);
  const [peekSide, setPeekSide] = useState<CardSide>('front');

  const palette = getPaletteById(card.paletteId);
  const seal = getSealById(card.sealColor);
  const desk = getDeskById(card.deskSurface);

  const handleToggleOpen = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (!next) {
      setCardOut(false);
    }
    onToggleEnvelopeSound(next);
  };

  const handleToggleCard = () => {
    if (!isOpen) {
      setIsOpen(true);
      setCardOut(true);
      onToggleEnvelopeSound(true);
      return;
    }
    const next = !cardOut;
    setCardOut(next);
    onToggleEnvelopeSound(next);
  };

  const linerBackground = () => {
    switch (card.envelopeLiner) {
      case 'striped':
        return {
          backgroundImage: `repeating-linear-gradient(45deg, ${palette.bgSecondary}, ${palette.bgSecondary} 8px, ${palette.border}28 8px, ${palette.border}28 16px)`,
        };
      case 'botanical':
        return {
          backgroundColor: palette.bgSecondary,
          backgroundImage: `radial-gradient(${palette.accent}28 2px, transparent 2px), radial-gradient(${palette.border}30 1.5px, transparent 1.5px)`,
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 14px 14px',
        };
      case 'geometric':
        return {
          backgroundColor: palette.bgSecondary,
          backgroundImage: `linear-gradient(135deg, ${palette.border}24 25%, transparent 25%), linear-gradient(225deg, ${palette.border}24 25%, transparent 25%), linear-gradient(45deg, ${palette.accent}1a 25%, transparent 25%), linear-gradient(315deg, ${palette.accent}1a 25%, ${palette.bgSecondary} 25%)`,
          backgroundSize: '24px 24px',
          backgroundPosition: '12px 0, 12px 0, 0 0, 0 0',
        };
      default:
        return { backgroundColor: palette.bgSecondary };
    }
  };

  return (
    <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1D2421]/10">
        <div>
          <p className="text-xs text-[#5A6B63]">Konvert ko‘rinishi · {card.title}</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#1D2421]">
            Konvertni ochib va muhrlab ko‘ring
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditCard}
            className="px-4 py-2 text-xs font-medium text-[#1D2421] bg-white border border-[#1D2421]/14 hover:bg-[#F7F8F6] rounded-lg transition-colors whitespace-nowrap"
          >
            Tahrirlashga qaytish
          </button>
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            PNG yuklab olish
          </button>
        </div>
      </div>

      {/* Realistic Tabletop Studio Stage */}
      <div
        className={`mt-8 rounded-2xl ${desk.className} px-4 sm:px-10 py-14 sm:py-20 flex flex-col items-center justify-center min-h-[600px] overflow-hidden shadow-inner transition-colors duration-300`}
      >
        <div className="relative w-full max-w-[470px] h-[340px] sm:h-[365px] flex items-end justify-center perspective-1400 mt-20">
          <div
            className="relative w-full h-[290px] sm:h-[312px] rounded-b-lg shadow-[0_32px_58px_-18px_rgba(12,18,16,0.48)]"
            style={{ backgroundColor: palette.envelope }}
          >
            <div
              className="absolute inset-x-2 top-2 bottom-2 rounded-sm transition-opacity duration-300"
              style={{
                ...linerBackground(),
                opacity: isOpen ? 1 : 0.2,
              }}
            />

            <div
              onClick={handleToggleCard}
              className="absolute left-1/2 w-[235px] sm:w-[260px] cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                bottom: cardOut ? '118px' : '24px',
                transform: `translateX(-50%) scale(${cardOut ? 1 : 0.88})`,
                zIndex: cardOut ? 16 : 8,
              }}
              title="Kartani chiqarish yoki ichiga solish"
            >
              <LiveCard card={card} side={peekSide} compact className="w-full" />
            </div>

            <div
              className="absolute inset-0 pointer-events-none z-20 rounded-b-lg overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                  backgroundColor: palette.envelope,
                  filter: 'brightness(0.94)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                  backgroundColor: palette.envelope,
                  filter: 'brightness(0.89)',
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)',
                  backgroundColor: palette.envelopeFlap,
                  boxShadow: 'inset 0 2px 14px rgba(0,0,0,0.22)',
                }}
              />
              <div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center transition-opacity duration-300"
                style={{ color: palette.envelopeText, opacity: isOpen ? 0.72 : 0.98 }}
              >
                <p className="text-[11px] tracking-wider uppercase opacity-75">Hurmat bilan</p>
                <p className="font-[family-name:var(--font-display)] text-sm sm:text-base mt-0.5 whitespace-nowrap">
                  {card.guestName.trim() || card.hosts || 'Aziz mehmon'}
                </p>
              </div>
            </div>

            <div
              className="absolute top-0 left-0 right-0 h-[175px] origin-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] preserve-3d"
              style={{
                transform: isOpen ? 'rotateX(176deg)' : 'rotateX(0deg)',
                zIndex: isOpen ? 4 : 30,
              }}
            >
              <div
                className="w-full h-full cursor-pointer"
                onClick={handleToggleOpen}
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  backgroundColor: isOpen ? palette.bgSecondary : palette.envelopeFlap,
                  ...(isOpen ? linerBackground() : {}),
                  filter: isOpen ? 'brightness(0.98)' : 'drop-shadow(0 8px 14px rgba(0,0,0,0.28))',
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleToggleOpen}
              className="absolute left-1/2 z-40 -translate-x-1/2 transition-all duration-300 cursor-pointer"
              style={{
                top: isOpen ? '22px' : '142px',
                opacity: isOpen ? 0 : 1,
                pointerEvents: isOpen ? 'none' : 'auto',
                transform: `translateX(-50%) scale(${isOpen ? 0.7 : 1})`,
              }}
              aria-label="Konvertni ochish"
              title="Konvertni ochish uchun muhrni bosing"
            >
              <WaxSealEmblem seal={seal} monogram={card.sealMonogram} size={66} />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleOpen}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            {isOpen ? <Mail className="w-4 h-4" aria-hidden="true" /> : <MailOpen className="w-4 h-4" aria-hidden="true" />}
            {isOpen ? 'Konvertni yopish' : 'Konvertni ochish'}
          </button>

          <button
            type="button"
            onClick={handleToggleCard}
            className="px-4 py-2.5 text-sm font-medium text-[#1D2421] bg-white border border-[#1D2421]/14 hover:bg-[#F7F8F6] rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            {cardOut ? 'Kartani ichiga solish' : 'Kartani chiqarish'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isOpen) setIsOpen(true);
              if (!cardOut) setCardOut(true);
              setPeekSide((s) => (s === 'front' ? 'back' : 'front'));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1D2421] bg-white border border-[#1D2421]/14 hover:bg-[#F7F8F6] rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <FlipHorizontal2 className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
            {peekSide === 'front' ? 'Orqa tomon' : 'Oldi tomon'}
          </button>

          <button
            type="button"
            onClick={() => {
              onStampSeal();
              setIsOpen(false);
              setCardOut(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1D2421] bg-white border border-[#1D2421]/14 hover:bg-[#F7F8F6] rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            <Stamp className="w-4 h-4 text-[#B08942]" aria-hidden="true" />
            Muhrlab yopish
          </button>
        </div>

        {/* Liner + Desk Selectors */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-xs mr-1 ${desk.isDark ? 'text-white/80' : 'text-[#2D3632]'}`}>Astar:</span>
            {ENVELOPE_LINERS.map((ln) => (
              <button
                key={ln.id}
                type="button"
                onClick={() => {
                  onChangeLiner(ln.id);
                  if (!isOpen) setIsOpen(true);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  card.envelopeLiner === ln.id
                    ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                    : 'border-[#1D2421]/12 bg-white text-[#4A5851] hover:bg-[#F4F5F2]'
                }`}
              >
                {ln.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-xs mr-1 ${desk.isDark ? 'text-white/80' : 'text-[#2D3632]'}`}>Stol:</span>
            {DESK_SURFACES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onChangeDesk(d.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  card.deskSurface === d.id
                    ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                    : 'border-[#1D2421]/12 bg-white text-[#4A5851] hover:bg-[#F4F5F2]'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
