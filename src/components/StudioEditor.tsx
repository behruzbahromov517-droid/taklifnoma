import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Coins,
  Copy,
  Download,
  FlipHorizontal2,
  ImagePlus,
  Lightbulb,
  Lock,
  Mail,
  Plus,
  Printer,
  Redo2,
  Save,
  Stamp,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  CARD_FORMATS,
  CATEGORIES,
  DESK_SURFACES,
  ENVELOPE_LINERS,
  FOIL_ACCENTS,
  FONTS,
  formatUzbekDate,
  FRAMES,
  getDeskById,
  getEffectiveCardColors,
  PALETTES,
  SEAL_COLORS,
  STICKERS,
  TEMPLATES,
  UZBEK_VERSES,
} from '../data/catalog';
import {
  CardSide,
  GameProgress,
  InvitationCard,
  InvitationCategory,
  OrderChallenge,
  PhotoFrameShape,
  PlacedSticker,
  StickerType,
} from '../types/invitation';
import { StickerArt, WaxSealEmblem } from './CardArtwork';
import { LiveCard } from './LiveCard';

type InspectorTab = 'template' | 'text' | 'style' | 'stickers' | 'seal';

const INK_SWATCHES = [
  { label: 'Standart', value: undefined },
  { label: 'Qora siyoh', value: '#1D2421' },
  { label: 'Zumrad', value: '#1B4D3E' },
  { label: 'To‘q moviy', value: '#172E50' },
  { label: 'Anor', value: '#6E222B' },
  { label: 'Fil suyagi', value: '#F7F2E7' },
  { label: 'Oltin', value: '#DFBE70' },
];

interface StudioEditorProps {
  card: InvitationCard;
  activeOrder: OrderChallenge | null;
  progress: GameProgress;
  stampAnimating: boolean;
  cardSide: CardSide;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onChangeSide: (side: CardSide) => void;
  onChangeCard: (patch: Partial<InvitationCard>) => void;
  onApplyCategory: (cat: InvitationCategory) => void;
  onAddSticker: (type: StickerType) => void;
  onUnlockSticker: (type: StickerType, cost: number) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onDeleteSticker: (id: string) => void;
  onStampSeal: () => void;
  onSaveCard: () => void;
  onCopyText: () => void;
  onDownloadBoth: () => void;
  onPrint: () => void;
  onOpenEnvelope: () => void;
  onSubmitOrder: () => void;
  onDismissOrder: () => void;
  onNotify: (msg: string) => void;
}

export function StudioEditor({
  card,
  activeOrder,
  progress,
  stampAnimating,
  cardSide,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onChangeSide,
  onChangeCard,
  onApplyCategory,
  onAddSticker,
  onUnlockSticker,
  onUpdateSticker,
  onDeleteSticker,
  onStampSeal,
  onSaveCard,
  onCopyText,
  onDownloadBoth,
  onPrint,
  onOpenEnvelope,
  onSubmitOrder,
  onDismissOrder,
  onNotify,
}: StudioEditorProps) {
  const [tab, setTab] = useState<InspectorTab>('template');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [newGuestInput, setNewGuestInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const colors = getEffectiveCardColors(card);
  const desk = getDeskById(card.deskSurface);
  const verses = UZBEK_VERSES[card.category] ?? UZBEK_VERSES.wedding;

  const orderStatus = activeOrder
    ? activeOrder.requirements.map((req) => ({
        ...req,
        passed: req.check(card),
      }))
    : [];
  const passedCount = orderStatus.filter((r) => r.passed).length;

  const tabs: { id: InspectorTab; label: string }[] = [
    { id: 'template', label: 'Shablon' },
    { id: 'text', label: 'Matn' },
    { id: 'style', label: 'Rang' },
    { id: 'stickers', label: 'Bezak' },
    { id: 'seal', label: 'Muhr' },
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Iltimos, faqat rasm faylini tanlang (JPG, PNG, WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      onNotify('Rasm hajmi 4 MB dan kichik bo‘lishi kerak.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCard({ photoDataUrl: reader.result });
        onChangeSide('front');
        onNotify('Surat kartaga joylashtirildi!');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddGuest = () => {
    const name = newGuestInput.trim();
    if (!name) return;
    const exists = card.guestList.some((g) => g.toLowerCase() === name.toLowerCase());
    onChangeCard({
      guestName: name,
      guestList: exists ? card.guestList : [...card.guestList, name],
    });
    setNewGuestInput('');
    onNotify(`Mehmon qo‘shildi: ${name}`);
  };

  const handleRemoveGuest = (name: string) => {
    onChangeCard({
      guestList: card.guestList.filter((g) => g !== name),
      guestName: card.guestName === name ? '' : card.guestName,
    });
  };

  return (
    <div className="max-w-[1340px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
      {/* Active Order Challenge Bar */}
      {activeOrder && (
        <div className="no-print mb-6 bg-white border border-[#1B4D3E]/25 rounded-xl px-5 py-4 shadow-sm animate-pop-in">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-[#5A6B63] tabular-nums">
                <span className="font-semibold text-[#1B4D3E]">Buyurtma {activeOrder.number}</span>
                <span aria-hidden="true">·</span>
                <span>{activeOrder.clientName}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#8C6D32]">+{activeOrder.rewardCoins} tanga</span>
              </div>
              <p className="text-sm text-[#1D2421] leading-relaxed">{activeOrder.brief}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4A5851] bg-[#F4F5F2] hover:bg-[#E7EAE5] rounded-lg transition-colors whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#B08942]" aria-hidden="true" />
                Yordam
              </button>
              <button
                type="button"
                onClick={onSubmitOrder}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors whitespace-nowrap"
              >
                Topshirish ({passedCount}/{orderStatus.length})
              </button>
              <button
                type="button"
                onClick={onDismissOrder}
                className="p-2 text-[#5A6B63] hover:text-[#1D2421] hover:bg-[#F4F5F2] rounded-lg transition-colors"
                title="Buyurtmani yopish"
                aria-label="Buyurtmani yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#1D2421]/8 flex flex-wrap items-center gap-x-5 gap-y-2">
            {orderStatus.map((req) => (
              <div key={req.id} className="flex items-center gap-1.5 text-xs">
                {req.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-[#9AA59F] shrink-0" aria-hidden="true" />
                )}
                <span className={req.passed ? 'text-[#1B4D3E] font-medium' : 'text-[#5A6B63]'}>
                  {req.label}
                </span>
              </div>
            ))}
          </div>

          {showHint && (
            <p className="mt-3 text-xs text-[#6B5428] bg-[#FAF6EC] px-3 py-2 rounded-lg border border-[#B08942]/25">
              Maslahat: {activeOrder.hint}
            </p>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Realistic Tabletop Focal Stage */}
        <section
          className={`print-stage lg:col-span-7 flex flex-col items-center justify-center rounded-2xl ${desk.className} p-6 sm:p-10 min-h-[600px] transition-colors duration-300 shadow-inner`}
        >
          <LiveCard
            card={card}
            side={cardSide}
            interactive
            selectedStickerId={selectedStickerId}
            onSelectSticker={setSelectedStickerId}
            onUpdateSticker={onUpdateSticker}
            onDeleteSticker={(id) => {
              onDeleteSticker(id);
              setSelectedStickerId(null);
            }}
            onStampClick={onStampSeal}
            stampAnimating={stampAnimating}
            className="w-full"
          />

          {/* Compact Action Toolbar */}
          <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center bg-white/95 border border-[#1D2421]/14 rounded-lg shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                title="Ortga qaytarish"
                aria-label="Ortga qaytarish"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-[#1D2421]/12" aria-hidden="true" />
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="p-2 text-[#1D2421] hover:bg-[#F4F5F2] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                title="Oldinga qaytarish"
                aria-label="Oldinga qaytarish"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onChangeSide(cardSide === 'front' ? 'back' : 'front')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              {cardSide === 'front' ? 'Orqa tomon' : 'Oldi tomon'}
            </button>
            <button
              type="button"
              onClick={onStampSeal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              <Stamp className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              {card.sealStamped ? 'Muhr yangilash' : 'Muhr bosish'}
            </button>
            <button
              type="button"
              onClick={onOpenEnvelope}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              Konvert
            </button>
            <button
              type="button"
              onClick={onCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
              title="Telegram / WhatsApp uchun matnni nusxalash"
            >
              <Copy className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              Matn
            </button>
            <button
              type="button"
              onClick={onDownloadBoth}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors whitespace-nowrap"
              title="Oldi va orqa tomonni birdan yuklab olish"
            >
              <Download className="w-3.5 h-3.5 text-[#1B4D3E]" aria-hidden="true" />
              2 tomon
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="p-2 text-[#1D2421] bg-white/95 border border-[#1D2421]/14 hover:bg-white rounded-lg shadow-xs transition-colors"
              title="Chop etish"
              aria-label="Chop etish"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onSaveCard}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg shadow-xs transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Saqlash
            </button>
          </div>

          <p
            className={`no-print mt-3 text-xs ${
              desk.isDark ? 'text-white/75' : 'text-[#2F3B36]'
            }`}
          >
            {cardSide === 'front'
              ? 'Bezaklarni karta ustida sichqoncha yoki barmoq bilan surib joylashtiring'
              : 'Orqa tomonda dastur, kiyinish uslubi, telefon va haqiqiy QR xarita kodi ko‘rinadi'}
          </p>
        </section>

        {/* Right Inspector Panel */}
        <aside className="no-print lg:col-span-5 bg-white border border-[#1D2421]/10 rounded-2xl overflow-hidden flex flex-col max-h-[860px]">
          <div className="p-2 border-b border-[#1D2421]/8 bg-[#FAFAF8]">
            <div className="grid grid-cols-5 gap-1">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`py-2 px-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#1B4D3E] text-white'
                      : 'text-[#4A5851] hover:bg-[#ECEEE9]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto studio-scroll space-y-6">
            {/* TAB: TEMPLATE, FORMAT, DESK & CATEGORIES */}
            {tab === 'template' && (
              <>
                <div>
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-2.5">
                    Taklifnoma turi (12 xil)
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CATEGORIES.map((cat) => {
                      const active = card.category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => onApplyCategory(cat.id)}
                          className={`text-left px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap truncate ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                              : 'border-[#1D2421]/10 text-[#1D2421] hover:bg-[#F4F5F2]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-xs font-semibold text-[#5A6B63]">
                      Qog‘oz shablonlari
                    </h3>
                    <button
                      type="button"
                      onClick={() => onChangeCard({ realisticPaper: !card.realisticPaper })}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                        card.realisticPaper
                          ? 'border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]'
                          : 'border-[#1D2421]/14 text-[#5A6B63] hover:bg-[#F4F5F2]'
                      }`}
                    >
                      {card.realisticPaper ? 'Realistik qog‘oz' : 'Vektor rejim'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {TEMPLATES.map((tpl) => {
                      const active = card.templateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => onChangeCard({ templateId: tpl.id })}
                          className={`group text-left rounded-xl border overflow-hidden transition-all ${
                            active
                              ? 'border-[#1B4D3E] ring-1 ring-[#1B4D3E]/40 bg-[#1B4D3E]/4'
                              : 'border-[#1D2421]/10 hover:border-[#1D2421]/28 bg-white'
                          }`}
                        >
                          {tpl.textureUrl ? (
                            <div className="h-16 w-full overflow-hidden bg-[#ECEEE9]">
                              <img
                                src={tpl.textureUrl}
                                alt={tpl.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          ) : (
                            <div className="h-16 w-full flex items-center justify-center bg-[#F4F3EE] border-b border-[#1D2421]/8">
                              <div
                                className={`w-8 h-10 border border-[#B08942]/80 ${
                                  tpl.id === 'arch' ? 'rounded-t-full' : 'rounded-xs'
                                }`}
                              />
                            </div>
                          )}
                          <div className="p-2.5">
                            <p className="text-xs font-semibold text-[#1D2421] truncate">{tpl.name}</p>
                            <p className="text-[10.5px] text-[#5A6B63] mt-0.5 line-clamp-1">
                              {tpl.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-2.5">
                    Karta formati
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {CARD_FORMATS.map((fmt) => (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => onChangeCard({ format: fmt.id })}
                        className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors ${
                          card.format === fmt.id
                            ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                            : 'border-[#1D2421]/10 text-[#4A5851] hover:bg-[#F4F5F2]'
                        }`}
                      >
                        <span className="block">{fmt.ratio}</span>
                        <span className="text-[10px] opacity-75 font-normal">{fmt.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-2.5">
                    Stol yuzasi
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {DESK_SURFACES.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onChangeCard({ deskSurface: d.id })}
                        className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                          card.deskSurface === d.id
                            ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                            : 'border-[#1D2421]/10 text-[#4A5851] hover:bg-[#F4F5F2]'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-md border border-black/15 shrink-0 ${d.className}`} />
                        <span>{d.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-2.5">
                    Ramka uslubi
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {FRAMES.map((fr) => (
                      <button
                        key={fr.id}
                        type="button"
                        onClick={() => onChangeCard({ frameStyle: fr.id })}
                        className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap truncate ${
                          card.frameStyle === fr.id
                            ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                            : 'border-[#1D2421]/10 text-[#4A5851] hover:bg-[#F4F5F2]'
                        }`}
                      >
                        {fr.name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB: TEXT (FRONT & BACK), GUESTS, PHOTO, VERSES & QR */}
            {tab === 'text' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1D2421]/8">
                  <div className="inline-flex bg-[#F4F5F2] p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => onChangeSide('front')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        cardSide === 'front' ? 'bg-white text-[#1B4D3E] shadow-xs' : 'text-[#5A6B63]'
                      }`}
                    >
                      Oldi tomon
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSide('back')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        cardSide === 'back' ? 'bg-white text-[#1B4D3E] shadow-xs' : 'text-[#5A6B63]'
                      }`}
                    >
                      Orqa tomon
                    </button>
                  </div>

                  {cardSide === 'front' && (
                    <div className="inline-flex bg-[#F4F5F2] rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => onChangeCard({ textAlign: 'center' })}
                        className={`p-1.5 rounded-md transition-colors ${
                          card.textAlign === 'center' ? 'bg-white text-[#1B4D3E] shadow-xs' : 'text-[#5A6B63]'
                        }`}
                        aria-label="Markazda"
                      >
                        <AlignCenter className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeCard({ textAlign: 'left' })}
                        className={`p-1.5 rounded-md transition-colors ${
                          card.textAlign === 'left' ? 'bg-white text-[#1B4D3E] shadow-xs' : 'text-[#5A6B63]'
                        }`}
                        aria-label="Chapga"
                      >
                        <AlignLeft className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {cardSide === 'front' ? (
                  <>
                    {/* Guest Name Personalizer */}
                    <div className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#1D2421]/10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#1D2421]">
                          Mehmon ismi (shaxsiy taklifnoma)
                        </span>
                        {card.guestName && (
                          <button
                            type="button"
                            onClick={() => onChangeCard({ guestName: '' })}
                            className="text-[11px] font-medium text-[#5A6B63] hover:text-[#1D2421]"
                          >
                            Tozalash
                          </button>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={newGuestInput}
                          onChange={(e) => setNewGuestInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddGuest()}
                          placeholder="Masalan: Karimovlar oilasi"
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                        />
                        <button
                          type="button"
                          onClick={handleAddGuest}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Qo‘shish
                        </button>
                      </div>
                      {card.guestList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {card.guestList.map((g) => {
                            const selected = card.guestName === g;
                            return (
                              <div
                                key={g}
                                className={`inline-flex items-center gap-1 rounded-md border text-[11px] pl-2 pr-1 py-1 transition-colors ${
                                  selected
                                    ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                                    : 'border-[#1D2421]/12 bg-white text-[#1D2421]'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeCard({ guestName: selected ? '' : g })
                                  }
                                  className="whitespace-nowrap"
                                >
                                  {g}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveGuest(g)}
                                  className="p-0.5 opacity-60 hover:opacity-100"
                                  aria-label={`${g} o‘chirish`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Photo Upload */}
                    <div className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#1D2421]/10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#1D2421]">Surat joylash (ixtiyoriy)</span>
                        {card.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() => onChangeCard({ photoDataUrl: undefined })}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C2F39] hover:underline"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            O‘chirish
                          </button>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B4D3E] bg-white border border-dashed border-[#1B4D3E]/40 rounded-lg hover:bg-[#1B4D3E]/5 transition-colors"
                      >
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                        {card.photoDataUrl ? 'Boshqa surat tanlash' : 'Qurilmadan surat yuklash'}
                      </button>
                      {card.photoDataUrl && (
                        <div className="grid grid-cols-3 gap-1.5 pt-1">
                          {(
                            [
                              { id: 'arch', label: 'Ravoq' },
                              { id: 'circle', label: 'Dumaloq' },
                              { id: 'rounded', label: 'To‘rtburchak' },
                            ] as { id: PhotoFrameShape; label: string }[]
                          ).map((sh) => (
                            <button
                              key={sh.id}
                              type="button"
                              onClick={() => onChangeCard({ photoShape: sh.id })}
                              className={`py-1.5 text-[11px] font-medium rounded-md border transition-colors ${
                                card.photoShape === sh.id
                                  ? 'border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]'
                                  : 'border-[#1D2421]/10 bg-white text-[#5A6B63]'
                              }`}
                            >
                              {sh.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="field-kicker" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Kirish so‘zi (mehmon ismi tanlanmasa)
                      </label>
                      <input
                        id="field-kicker"
                        type="text"
                        value={card.kicker}
                        onChange={(e) => onChangeCard({ kicker: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-title" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Sarlavha
                      </label>
                      <input
                        id="field-title"
                        type="text"
                        value={card.title}
                        onChange={(e) => onChangeCard({ title: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-hosts" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Ismlar / Mezbonlar
                      </label>
                      <input
                        id="field-hosts"
                        type="text"
                        value={card.hosts}
                        onChange={(e) => onChangeCard({ hosts: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="field-date" className="block text-xs font-medium text-[#4A5851] mb-1">
                          Sana
                        </label>
                        <div className="relative flex items-center">
                          <input
                            id="field-date"
                            type="text"
                            value={card.date}
                            onChange={(e) => onChangeCard({ date: e.target.value })}
                            className="w-full pl-3 pr-8 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                          />
                          <label
                            className="absolute right-2 cursor-pointer text-[#5A6B63] hover:text-[#1B4D3E]"
                            title="Kalendardan tanlash"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <input
                              type="date"
                              className="sr-only"
                              onChange={(e) => {
                                if (e.target.value) {
                                  onChangeCard({ date: formatUzbekDate(e.target.value) });
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="field-time" className="block text-xs font-medium text-[#4A5851] mb-1">
                          Vaqt
                        </label>
                        <input
                          id="field-time"
                          type="text"
                          value={card.time}
                          onChange={(e) => onChangeCard({ time: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="field-venue" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Manzil
                      </label>
                      <input
                        id="field-venue"
                        type="text"
                        value={card.venue}
                        onChange={(e) => onChangeCard({ venue: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <label htmlFor="field-message" className="text-xs font-medium text-[#4A5851]">
                          Taklif matni
                        </label>
                        <div className="flex flex-wrap gap-1">
                          {verses.map((v) => (
                            <button
                              key={v.label}
                              type="button"
                              onClick={() => onChangeCard({ message: v.text })}
                              className="px-2 py-0.5 text-[10.5px] font-medium text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/16 rounded transition-colors"
                            >
                              {v.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        id="field-message"
                        rows={3}
                        value={card.message}
                        onChange={(e) => onChangeCard({ message: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421] resize-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-note" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Qo‘shimcha izoh
                      </label>
                      <input
                        id="field-note"
                        type="text"
                        value={card.note}
                        onChange={(e) => onChangeCard({ note: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="field-back-heading" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Orqa tomon sarlavhasi
                      </label>
                      <input
                        id="field-back-heading"
                        type="text"
                        value={card.backHeading}
                        onChange={(e) => onChangeCard({ backHeading: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-schedule" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Dastur (har bir qator — alohida vaqt)
                      </label>
                      <textarea
                        id="field-schedule"
                        rows={4}
                        value={card.schedule}
                        onChange={(e) => onChangeCard({ schedule: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421] resize-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-dress" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Kiyinish uslubi
                      </label>
                      <input
                        id="field-dress"
                        type="text"
                        value={card.dressCode}
                        onChange={(e) => onChangeCard({ dressCode: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                    <div>
                      <label htmlFor="field-phone" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Aloqa telefoni
                      </label>
                      <input
                        id="field-phone"
                        type="text"
                        value={card.rsvpPhone}
                        onChange={(e) => onChangeCard({ rsvpPhone: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421] tabular-nums"
                        placeholder="+998 90 123 45 67"
                      />
                    </div>

                    {/* Real Scannable QR Code Settings */}
                    <div className="p-3.5 rounded-xl bg-[#FAFAF8] border border-[#1D2421]/10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#1D2421]">
                          Xarita QR kodi (skanerlanadi)
                        </span>
                        <button
                          type="button"
                          onClick={() => onChangeCard({ showQr: !card.showQr })}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                            card.showQr
                              ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                              : 'border-[#1D2421]/14 bg-white text-[#5A6B63]'
                          }`}
                        >
                          {card.showQr ? 'Ko‘rsatilmoqda' : 'Yashirilgan'}
                        </button>
                      </div>
                      {card.showQr && (
                        <input
                          type="url"
                          value={card.locationUrl}
                          onChange={(e) => onChangeCard({ locationUrl: e.target.value })}
                          placeholder="https://maps.google.com/?q=Tashkent"
                          className="w-full px-3 py-2 text-xs bg-white border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                        />
                      )}
                    </div>

                    <div>
                      <label htmlFor="field-back-note" className="block text-xs font-medium text-[#4A5851] mb-1">
                        Pastki izoh
                      </label>
                      <input
                        id="field-back-note"
                        type="text"
                        value={card.backNote}
                        onChange={(e) => onChangeCard({ backNote: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB: COLORS, FOIL, TITLE SCALE & FONTS */}
            {tab === 'style' && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-[#5A6B63]">Sarlavha o‘lchami</h3>
                    <span className="text-xs text-[#1D2421] tabular-nums">
                      {Math.round((card.titleScale || 1) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.78}
                    max={1.25}
                    step={0.02}
                    value={card.titleScale || 1}
                    onChange={(e) => onChangeCard({ titleScale: parseFloat(e.target.value) })}
                    className="w-full accent-[#1B4D3E]"
                  />
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-2.5">
                    Sarlavha siyoh rangi
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {INK_SWATCHES.map((sw) => {
                      const active = card.textColorOverride === sw.value;
                      return (
                        <button
                          key={sw.label}
                          type="button"
                          onClick={() => onChangeCard({ textColorOverride: sw.value })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                              : 'border-[#1D2421]/12 bg-white text-[#4A5851] hover:bg-[#F7F8F6]'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{
                              background: sw.value ?? 'linear-gradient(135deg, #1B4D3E 50%, #DFBE70 50%)',
                            }}
                          />
                          {sw.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-3">
                    Metall zar qoplama (Foil)
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {FOIL_ACCENTS.map((f) => {
                      const active = card.foilAccent === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onChangeCard({ foilAccent: f.id })}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-colors ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/6'
                              : 'border-[#1D2421]/10 hover:bg-[#F7F8F6]'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full border border-black/10 shrink-0"
                            style={{ background: f.gradientCss }}
                          />
                          <span className="text-xs font-medium text-[#1D2421]">{f.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-3">
                    Ranglar majmuasi (Konvert va vektor)
                  </h3>
                  <div className="space-y-2">
                    {PALETTES.map((pal) => {
                      const active = card.paletteId === pal.id;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => onChangeCard({ paletteId: pal.id })}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-colors ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/6'
                              : 'border-[#1D2421]/10 hover:bg-[#F7F8F6]'
                          }`}
                        >
                          <span className="text-sm font-medium text-[#1D2421]">{pal.name}</span>
                          <span className="flex items-center gap-1.5" aria-hidden="true">
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: pal.bg }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: pal.accent }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/15"
                              style={{ backgroundColor: pal.envelope }}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-3">
                    Shrift uslubi
                  </h3>
                  <div className="space-y-2">
                    {FONTS.map((f) => {
                      const active = card.fontStyle === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onChangeCard({ fontStyle: f.id })}
                          className={`w-full flex items-baseline justify-between px-3.5 py-2.5 rounded-xl border transition-colors ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/6'
                              : 'border-[#1D2421]/10 hover:bg-[#F7F8F6]'
                          }`}
                        >
                          <span className={`${f.displayClass} text-lg font-semibold text-[#1D2421]`}>
                            {f.name}
                          </span>
                          <span className="text-xs text-[#5A6B63]">{f.mood}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* TAB: STICKERS */}
            {tab === 'stickers' && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-[#5A6B63]">
                    Bezaklar va ornamentlar
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8C6D32] tabular-nums">
                    <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                    {progress.coins}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {STICKERS.map((stk) => {
                    const unlocked = progress.unlockedStickers.includes(stk.type);
                    const canAfford = progress.coins >= stk.unlockCost;
                    return (
                      <button
                        key={stk.type}
                        type="button"
                        onClick={() => {
                          if (unlocked) {
                            onChangeSide('front');
                            onAddSticker(stk.type);
                          } else {
                            onUnlockSticker(stk.type, stk.unlockCost);
                          }
                        }}
                        className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-colors ${
                          unlocked
                            ? 'border-[#1D2421]/10 bg-[#FAFAF8] hover:border-[#1B4D3E] hover:bg-white'
                            : canAfford
                            ? 'border-[#B08942]/40 bg-[#FAF6EC] hover:bg-[#F5EEDB]'
                            : 'border-[#1D2421]/8 bg-[#F4F5F2] opacity-70'
                        }`}
                      >
                        <div className="w-10 h-10 flex items-center justify-center">
                          <StickerArt
                            type={stk.type}
                            color={colors.isDark ? '#1B4D3E' : colors.accent}
                            accent="#B08942"
                          />
                        </div>
                        <span className="mt-1.5 text-[11px] font-medium text-[#1D2421] truncate w-full text-center">
                          {stk.name}
                        </span>
                        {!unlocked && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#8C6D32] tabular-nums">
                            <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                            {stk.unlockCost}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {card.stickers.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-[#1D2421]/8 flex items-center justify-between text-xs text-[#5A6B63]">
                    <span className="tabular-nums">Kartada: {card.stickers.length} ta bezak</span>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCard({ stickers: [] });
                        setSelectedStickerId(null);
                      }}
                      className="text-[#8C2F39] hover:underline font-medium"
                    >
                      Barchasini tozalash
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB: SEAL & ENVELOPE */}
            {tab === 'seal' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-3">
                    Mum muhr rangi
                  </h3>
                  <div className="grid grid-cols-3 gap-2.5">
                    {SEAL_COLORS.map((s) => {
                      const active = card.sealColor === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onChangeCard({ sealColor: s.id })}
                          className={`flex flex-col items-center p-2.5 rounded-xl border transition-colors ${
                            active
                              ? 'border-[#1B4D3E] bg-[#1B4D3E]/6'
                              : 'border-[#1D2421]/10 hover:bg-[#F7F8F6]'
                          }`}
                        >
                          <WaxSealEmblem seal={s} monogram={card.sealMonogram} size={46} />
                          <span className="mt-1.5 text-[11px] font-medium text-[#1D2421]">
                            {s.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="field-monogram" className="block text-xs font-medium text-[#4A5851] mb-1">
                    Muhr harflari (1–3 belgi)
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      id="field-monogram"
                      type="text"
                      maxLength={3}
                      value={card.sealMonogram}
                      onChange={(e) => onChangeCard({ sealMonogram: e.target.value.toUpperCase() })}
                      className="w-28 px-3 py-2 text-sm font-semibold uppercase tracking-widest text-center bg-[#FAFAF8] border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
                      placeholder="MS"
                    />
                    <button
                      type="button"
                      onClick={onStampSeal}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Stamp className="w-3.5 h-3.5" aria-hidden="true" />
                      {card.sealStamped ? 'Qayta bosish' : 'Muhr bosish'}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1D2421]/8">
                  <h3 className="text-xs font-semibold text-[#5A6B63] mb-3">
                    Konvert ichki astari
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {ENVELOPE_LINERS.map((ln) => (
                      <button
                        key={ln.id}
                        type="button"
                        onClick={() => onChangeCard({ envelopeLiner: ln.id })}
                        className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors ${
                          card.envelopeLiner === ln.id
                            ? 'border-[#1B4D3E] bg-[#1B4D3E]/8 text-[#1B4D3E]'
                            : 'border-[#1D2421]/10 text-[#4A5851] hover:bg-[#F4F5F2]'
                        }`}
                      >
                        {ln.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
