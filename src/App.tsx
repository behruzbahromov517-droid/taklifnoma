/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Coins, Download, FolderArchive, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { EnvelopePreview } from './components/EnvelopePreview';
import { OrdersGame } from './components/OrdersGame';
import { SavedGallery } from './components/SavedGallery';
import { StudioEditor } from './components/StudioEditor';
import {
  createCardFromCategory,
  DEFAULT_PROGRESS,
  formatInvitationShareText,
  getCategoryById,
  getTemplateById,
  ORDER_CHALLENGES,
} from './data/catalog';
import {
  CardSide,
  GameProgress,
  InvitationCard,
  InvitationCategory,
  OrderChallenge,
  OrderResult,
  PlacedSticker,
  StickerType,
  TabView,
  TemplateId,
} from './types/invitation';
import {
  playEnvelopeToggle,
  playPaperClick,
  playStickerPop,
  playSuccessChime,
  playUnlockSound,
  playWaxStamp,
} from './utils/audio';
import { downloadBothSidesAsPng, downloadCardAsPng } from './utils/exportPng';

const STORAGE_CARDS_KEY = 'taklifnoma_saved_cards_v2';
const STORAGE_PROGRESS_KEY = 'taklifnoma_game_progress_v2';

function normalizeCard(raw: Partial<InvitationCard>): InvitationCard {
  const base = createCardFromCategory(raw.category ?? 'wedding');
  return {
    ...base,
    ...raw,
    format: raw.format ?? base.format,
    realisticPaper: typeof raw.realisticPaper === 'boolean' ? raw.realisticPaper : true,
    foilAccent: raw.foilAccent ?? base.foilAccent,
    deskSurface: raw.deskSurface ?? base.deskSurface,
    photoShape: raw.photoShape ?? 'arch',
    backHeading: raw.backHeading ?? base.backHeading,
    dressCode: raw.dressCode ?? base.dressCode,
    schedule: raw.schedule ?? base.schedule,
    rsvpPhone: raw.rsvpPhone ?? base.rsvpPhone,
    backNote: raw.backNote ?? base.backNote,
    guestName: raw.guestName ?? '',
    guestList: Array.isArray(raw.guestList) ? raw.guestList : base.guestList,
    titleScale: typeof raw.titleScale === 'number' ? raw.titleScale : 1,
    textColorOverride: raw.textColorOverride,
    locationUrl: raw.locationUrl ?? base.locationUrl,
    showQr: typeof raw.showQr === 'boolean' ? raw.showQr : true,
    stickers: Array.isArray(raw.stickers) ? raw.stickers : base.stickers,
  };
}

function loadSavedCards(): InvitationCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_CARDS_KEY);
    if (!raw) {
      return [
        createCardFromCategory('wedding'),
        createCardFromCategory('sunnat'),
        createCardFromCategory('birthday'),
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeCard) : [];
  } catch {
    return [];
  }
}

function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_PROGRESS.coins,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      completedOrders: parsed.completedOrders ?? {},
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? parsed.unlockedStickers
        : DEFAULT_PROGRESS.unlockedStickers,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [view, setView] = useState<TabView>('orders');
  const [currentCard, setCurrentCard] = useState<InvitationCard>(() => createCardFromCategory('wedding'));
  const [historyPast, setHistoryPast] = useState<InvitationCard[]>([]);
  const [historyFuture, setHistoryFuture] = useState<InvitationCard[]>([]);
  const currentCardRef = useRef<InvitationCard>(currentCard);
  const lastHistoryPushRef = useRef<number>(0);
  const [cardSide, setCardSide] = useState<CardSide>('front');
  const [savedCards, setSavedCards] = useState<InvitationCard[]>(loadSavedCards);
  const [progress, setProgress] = useState<GameProgress>(loadProgress);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [stampAnimating, setStampAnimating] = useState(false);
  const [orderModal, setOrderModal] = useState<{ order: OrderChallenge; result: OrderResult } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [zipDownloading, setZipDownloading] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!downloadMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(e.target as Node)) {
        setDownloadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [downloadMenuOpen]);

  useEffect(() => {
    currentCardRef.current = currentCard;
  }, [currentCard]);

  const activeOrder = activeOrderId
    ? ORDER_CHALLENGES.find((o) => o.id === activeOrderId) ?? null
    : null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CARDS_KEY, JSON.stringify(savedCards));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedCards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const resetHistoryWithCard = useCallback((next: InvitationCard) => {
    currentCardRef.current = next;
    lastHistoryPushRef.current = 0;
    setHistoryPast([]);
    setHistoryFuture([]);
    setCurrentCard(next);
  }, []);

  const commitCardUpdate = useCallback(
    (updater: (prev: InvitationCard) => InvitationCard, coalesceMs = 0) => {
      const prev = currentCardRef.current;
      const next = updater(prev);
      const now = Date.now();
      if (coalesceMs === 0 || now - lastHistoryPushRef.current > coalesceMs) {
        setHistoryPast((past) => [...past.slice(-24), prev]);
        lastHistoryPushRef.current = now;
      }
      setHistoryFuture([]);
      currentCardRef.current = next;
      setCurrentCard(next);
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const current = currentCardRef.current;
    setHistoryPast((past) => past.slice(0, -1));
    setHistoryFuture((future) => [current, ...future.slice(0, 24)]);
    currentCardRef.current = previous;
    lastHistoryPushRef.current = 0;
    setCurrentCard(previous);
    playPaperClick(progress.soundEnabled);
  }, [historyPast, progress.soundEnabled]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const current = currentCardRef.current;
    setHistoryFuture((future) => future.slice(1));
    setHistoryPast((past) => [...past.slice(-24), current]);
    currentCardRef.current = next;
    lastHistoryPushRef.current = 0;
    setCurrentCard(next);
    playPaperClick(progress.soundEnabled);
  }, [historyFuture, progress.soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (view !== 'studio') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, handleUndo, handleRedo]);

  const handleChangeCard = (patch: Partial<InvitationCard>) => {
    const textKeys = new Set([
      'kicker',
      'title',
      'hosts',
      'date',
      'time',
      'venue',
      'message',
      'note',
      'backHeading',
      'dressCode',
      'schedule',
      'rsvpPhone',
      'backNote',
      'guestName',
      'locationUrl',
      'sealMonogram',
      'titleScale',
    ]);
    const isContinuous = Object.keys(patch).every((k) => textKeys.has(k));
    if (!isContinuous) {
      playPaperClick(progress.soundEnabled);
    }
    commitCardUpdate(
      (prev) => ({
        ...prev,
        ...patch,
        updatedAt: Date.now(),
      }),
      isContinuous ? 500 : 0
    );
  };

  const handleApplyCategory = (category: InvitationCategory) => {
    playPaperClick(progress.soundEnabled);
    const meta = getCategoryById(category);
    commitCardUpdate((prev) => ({
      ...prev,
      category: meta.id,
      templateId: meta.defaultTemplate,
      paletteId: meta.defaultPalette,
      frameStyle: meta.defaultFrame,
      fontStyle: meta.defaultFont,
      foilAccent: meta.defaultFoil,
      textColorOverride: undefined,
      kicker: meta.defaultKicker,
      title: meta.defaultTitle,
      hosts: meta.defaultHosts,
      date: meta.defaultDate,
      time: meta.defaultTime,
      venue: meta.defaultVenue,
      message: meta.defaultMessage,
      note: meta.defaultNote,
      dressCode: meta.defaultDressCode,
      schedule: meta.defaultSchedule,
      rsvpPhone: meta.defaultRsvpPhone,
      sealMonogram: meta.defaultMonogram,
      sealColor: meta.defaultSeal,
      updatedAt: Date.now(),
    }));
  };

  const handleAddSticker = (type: StickerType) => {
    playStickerPop(progress.soundEnabled);
    const count = currentCardRef.current.stickers.length;
    const xOffsets = [50, 22, 78, 22, 78, 50];
    const yOffsets = [13, 18, 18, 82, 82, 84];
    const newSticker: PlacedSticker = {
      id: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      x: xOffsets[count % xOffsets.length],
      y: yOffsets[count % yOffsets.length],
      scale: 0.95,
      rotation: (count % 3 - 1) * 8,
    };
    commitCardUpdate((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newSticker],
      updatedAt: Date.now(),
    }));
  };

  const handleUnlockSticker = (type: StickerType, cost: number) => {
    if (progress.coins < cost) {
      showToast(`Yetarli tanga yo‘q (${cost} tanga kerak). Buyurtma bajarib tanga yig‘ing!`);
      return;
    }
    playUnlockSound(progress.soundEnabled);
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      unlockedStickers: [...prev.unlockedStickers, type],
    }));
    handleAddSticker(type);
    showToast('Yangi bezak ochildi va kartaga qo‘shildi!');
  };

  const handleUpdateSticker = (id: string, patch: Partial<PlacedSticker>) => {
    commitCardUpdate(
      (prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        updatedAt: Date.now(),
      }),
      450
    );
  };

  const handleDeleteSticker = (id: string) => {
    playPaperClick(progress.soundEnabled);
    commitCardUpdate((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
      updatedAt: Date.now(),
    }));
  };

  const handleStampSeal = () => {
    playWaxStamp(progress.soundEnabled);
    setStampAnimating(false);
    commitCardUpdate((prev) => ({
      ...prev,
      sealStamped: true,
      updatedAt: Date.now(),
    }));
    window.requestAnimationFrame(() => {
      setStampAnimating(true);
      window.setTimeout(() => setStampAnimating(false), 420);
    });
  };

  const handleSaveCard = () => {
    playPaperClick(progress.soundEnabled);
    setSavedCards((prev) => {
      const exists = prev.some((c) => c.id === currentCard.id);
      const stamped = { ...currentCard, updatedAt: Date.now() };
      if (exists) {
        return prev.map((c) => (c.id === currentCard.id ? stamped : c));
      }
      return [stamped, ...prev];
    });
    showToast('Taklifnoma saqlandi!');
  };

  const handleCopyText = async (target: InvitationCard = currentCard) => {
    playPaperClick(progress.soundEnabled);
    const text = formatInvitationShareText(target);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Taklifnoma matni nusxalandi!');
    } catch {
      showToast('Matnni nusxalashda xatolik yuz berdi.');
    }
  };

  const handlePrint = () => {
    playPaperClick(progress.soundEnabled);
    window.print();
  };

  const handleDownloadCard = async (target: InvitationCard = currentCard, side: CardSide = cardSide) => {
    playPaperClick(progress.soundEnabled);
    try {
      await downloadCardAsPng(target, side);
      showToast(
        side === 'back'
          ? 'Orqa tomon PNG shaklida yuklab olindi!'
          : 'Taklifnoma PNG shaklida yuklab olindi!'
      );
    } catch {
      showToast('Yuklab olishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    }
  };

  const handleDownloadProjectZip = async () => {
    if (zipDownloading) return;
    setDownloadMenuOpen(false);
    playPaperClick(progress.soundEnabled);
    setZipDownloading(true);
    try {
      const response = await fetch('/taklifnoma.zip', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('ZIP topilmadi');
      }
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        throw new Error('ZIP o‘rniga HTML qaytdi');
      }
      const buffer = await response.arrayBuffer();
      const signature = new Uint8Array(buffer.slice(0, 4));
      if (signature[0] !== 0x50 || signature[1] !== 0x4b) {
        throw new Error('Fayl ZIP formatida emas');
      }
      const blob = new Blob([buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'taklifnoma.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('taklifnoma.zip yuklab olindi!');
    } catch {
      showToast('ZIP faylni yuklab olishda xatolik yuz berdi.');
    } finally {
      setZipDownloading(false);
    }
  };

  const handleDownloadBoth = async () => {
    playPaperClick(progress.soundEnabled);
    try {
      await downloadBothSidesAsPng(currentCard);
      showToast('Oldi va orqa tomon PNG shaklida yuklab olindi!');
    } catch {
      showToast('Yuklab olishda xatolik yuz berdi. Qayta urinib ko‘ring.');
    }
  };

  const handleOpenTemplate = (templateId: TemplateId) => {
    playPaperClick(progress.soundEnabled);
    const tpl = getTemplateById(templateId);
    const nextCard = createCardFromCategory(tpl.recommendedCategory);
    nextCard.templateId = tpl.id;
    nextCard.realisticPaper = Boolean(tpl.textureUrl);
    setActiveOrderId(null);
    setCardSide('front');
    resetHistoryWithCard(nextCard);
    setView('studio');
  };

  const handleStartOrder = (order: OrderChallenge) => {
    playPaperClick(progress.soundEnabled);
    setActiveOrderId(order.id);
    setCardSide('front');
    const starter = createCardFromCategory(order.starterCategoryPreset);
    starter.templateId = order.id === 'order_wedding_1' ? 'minimal' : 'botanical';
    starter.paletteId = order.id === 'order_graduation_1' ? 'ivory_emerald' : 'sand_charcoal';
    starter.frameStyle = 'minimal';
    starter.fontStyle = order.id === 'order_business_1' ? 'fraunces' : 'jakarta';
    starter.format = 'portrait';
    starter.realisticPaper = order.id !== 'order_wedding_1';
    starter.foilAccent = order.id === 'order_business_1' ? 'bronze' : order.id === 'order_kelin_1' ? 'gold' : 'silver';
    starter.deskSurface = order.id === 'order_graduation_1' ? 'linen' : 'marble';
    starter.sealStamped = false;
    starter.stickers = [];
    resetHistoryWithCard(starter);
    setView('studio');
  };

  const handleSubmitOrder = () => {
    if (!activeOrder) return;
    const totalCount = activeOrder.requirements.length;
    const matchedCount = activeOrder.requirements.filter((r) => r.check(currentCard)).length;
    const ratio = matchedCount / Math.max(1, totalCount);

    let stars = 0;
    let feedback = 'Hali bir nechta talab bajarilmagan. Yordam tugmasidan foydalanib yana urinib ko‘ring.';
    if (ratio === 1) {
      stars = 3;
      feedback = 'Ajoyib! Mijozning barcha talablari bekamu ko‘st bajarildi.';
    } else if (ratio >= 0.7) {
      stars = 2;
      feedback = 'Juda yaxshi! Yana bitta-ikkita bezakni moslasangiz 3 yulduz olasiz.';
    } else if (ratio >= 0.4) {
      stars = 1;
      feedback = 'Yaxshi boshlanish! Talablar ro‘yxatiga qarab taklifnomani boyiting.';
    }

    const prevResult = progress.completedOrders[activeOrder.id];
    const baseReward = Math.round(activeOrder.rewardCoins * (stars / 3));
    const coinsEarned =
      prevResult && prevResult.stars >= stars ? Math.min(10, baseReward) : Math.max(0, baseReward);

    const result: OrderResult = {
      orderId: activeOrder.id,
      stars,
      matchedCount,
      totalCount,
      coinsEarned,
      completedAt: Date.now(),
      feedback,
    };

    playSuccessChime(progress.soundEnabled, stars);

    setProgress((prev) => {
      const bestResult =
        prevResult && prevResult.stars > stars ? prevResult : result;
      return {
        ...prev,
        coins: prev.coins + coinsEarned,
        streak: stars >= 2 ? prev.streak + 1 : 0,
        completedOrders: {
          ...prev.completedOrders,
          [activeOrder.id]: bestResult,
        },
      };
    });

    if (stars >= 2) {
      setSavedCards((prev) => {
        const copy: InvitationCard = {
          ...currentCard,
          id: `order_saved_${activeOrder.id}_${Date.now()}`,
          updatedAt: Date.now(),
        };
        return [copy, ...prev];
      });
    }

    setOrderModal({ order: activeOrder, result });
  };

  const handleNextOrder = () => {
    if (!orderModal) return;
    const idx = ORDER_CHALLENGES.findIndex((o) => o.id === orderModal.order.id);
    const nextOrder = ORDER_CHALLENGES[(idx + 1) % ORDER_CHALLENGES.length];
    setOrderModal(null);
    handleStartOrder(nextOrder);
  };

  const navItems: { id: TabView; label: string }[] = [
    { id: 'orders', label: 'Buyurtmalar' },
    { id: 'studio', label: 'Ustaxona' },
    { id: 'envelope', label: 'Konvert' },
    { id: 'saved', label: 'Saqlanganlar' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F2] text-[#1D2421]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F4F5F2]/92 backdrop-blur-md border-b border-[#1D2421]/10">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('orders')}
            className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[#1D2421] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Taklifnoma
          </button>

          <nav className="hidden sm:flex items-center gap-6" aria-label="Asosiy bo‘limlar">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playPaperClick(progress.soundEnabled);
                    setView(item.id);
                  }}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#1B4D3E] border-[#1B4D3E]'
                      : 'text-[#5A6B63] border-transparent hover:text-[#1D2421]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="relative shrink-0" ref={downloadMenuRef}>
            <button
              type="button"
              onClick={() => setDownloadMenuOpen((prev) => !prev)}
              aria-expanded={downloadMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Yuklab olish
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${downloadMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {downloadMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-[#1D2421]/12 shadow-xl py-1.5 z-50"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setDownloadMenuOpen(false);
                    handleDownloadCard(currentCard, view === 'studio' ? cardSide : 'front');
                  }}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#F4F5F2] transition-colors flex items-start gap-2.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 mt-0.5 text-[#5A6B63] shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium text-[#1D2421]">Taklifnoma rasmi (PNG)</span>
                    <span className="block text-xs text-[#5A6B63]">Hozirgi kartani rasm qilib saqlash</span>
                  </span>
                </button>
                <div className="my-1 border-t border-[#1D2421]/8" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleDownloadProjectZip}
                  disabled={zipDownloading}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-[#F4F5F2] transition-colors flex items-start gap-2.5 disabled:opacity-60 cursor-pointer"
                >
                  <FolderArchive className="w-4 h-4 mt-0.5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium text-[#1B4D3E]">
                      {zipDownloading ? 'Yuklanmoqda...' : 'O‘yin fayli (ZIP)'}
                    </span>
                    <span className="block text-xs text-[#5A6B63]">taklifnoma.zip · 5.3 MB</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        <nav
          className="sm:hidden flex items-center justify-around border-t border-[#1D2421]/8 px-2 py-1.5 bg-[#F4F5F2]"
          aria-label="Mobil bo‘limlar"
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                  active ? 'bg-[#1B4D3E]/10 text-[#1B4D3E]' : 'text-[#5A6B63]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'orders' && (
          <OrdersGame
            progress={progress}
            activeOrderId={activeOrderId}
            onStartOrder={handleStartOrder}
            onOpenTemplate={handleOpenTemplate}
            onOpenFreeStudio={() => {
              setActiveOrderId(null);
              setCardSide('front');
              setView('studio');
            }}
          />
        )}

        {view === 'studio' && (
          <StudioEditor
            card={currentCard}
            activeOrder={activeOrder}
            progress={progress}
            stampAnimating={stampAnimating}
            cardSide={cardSide}
            canUndo={historyPast.length > 0}
            canRedo={historyFuture.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onChangeSide={setCardSide}
            onChangeCard={handleChangeCard}
            onApplyCategory={handleApplyCategory}
            onAddSticker={handleAddSticker}
            onUnlockSticker={handleUnlockSticker}
            onUpdateSticker={handleUpdateSticker}
            onDeleteSticker={handleDeleteSticker}
            onStampSeal={handleStampSeal}
            onSaveCard={handleSaveCard}
            onCopyText={() => handleCopyText(currentCard)}
            onDownloadBoth={handleDownloadBoth}
            onPrint={handlePrint}
            onOpenEnvelope={() => setView('envelope')}
            onSubmitOrder={handleSubmitOrder}
            onDismissOrder={() => setActiveOrderId(null)}
            onNotify={showToast}
          />
        )}

        {view === 'envelope' && (
          <EnvelopePreview
            card={currentCard}
            onChangeLiner={(liner) => handleChangeCard({ envelopeLiner: liner })}
            onChangeDesk={(desk) => handleChangeCard({ deskSurface: desk })}
            onStampSeal={handleStampSeal}
            onToggleEnvelopeSound={(opening) => playEnvelopeToggle(progress.soundEnabled, opening)}
            onDownload={() => handleDownloadCard(currentCard, 'front')}
            onEditCard={() => setView('studio')}
          />
        )}

        {view === 'saved' && (
          <SavedGallery
            cards={savedCards}
            onEdit={(item) => {
              setActiveOrderId(null);
              setCardSide('front');
              resetHistoryWithCard(item);
              setView('studio');
            }}
            onPreviewEnvelope={(item) => {
              resetHistoryWithCard(item);
              setView('envelope');
            }}
            onCopyText={(item) => handleCopyText(item)}
            onDuplicate={(item) => {
              const copy: InvitationCard = {
                ...item,
                id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
                title: `${item.title} (nusxa)`,
                updatedAt: Date.now(),
              };
              setSavedCards((prev) => [copy, ...prev]);
              showToast('Nusxa yaratildi!');
            }}
            onDelete={(id) => {
              setSavedCards((prev) => prev.filter((c) => c.id !== id));
              showToast('Taklifnoma o‘chirildi.');
            }}
            onDownload={(item) => handleDownloadCard(item, 'front')}
            onCreateNew={() => {
              setActiveOrderId(null);
              setCardSide('front');
              resetHistoryWithCard(createCardFromCategory('wedding'));
              setView('studio');
            }}
          />
        )}
      </main>

      <footer className="border-t border-[#1D2421]/10 bg-[#F4F5F2] mt-12">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A6B63]">
          <p>
            Taklifnoma · Ijodiy ustaxona va bayram o‘yini
          </p>
          <div className="flex flex-wrap items-center gap-5 tabular-nums">
            <button
              type="button"
              onClick={handleDownloadProjectZip}
              disabled={zipDownloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium text-[#1B4D3E] bg-white border border-[#1B4D3E]/25 hover:bg-[#1B4D3E]/5 rounded-lg disabled:opacity-60 transition-colors cursor-pointer"
            >
              <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
              {zipDownloading ? 'Yuklanmoqda...' : 'taklifnoma.zip (5.3 MB)'}
            </button>
            <span className="inline-flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-[#B08942]" aria-hidden="true" />
              {progress.coins} tanga
            </span>
            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              className="inline-flex items-center gap-1.5 hover:text-[#1D2421] transition-colors cursor-pointer"
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Ovoz yoqilgan
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  Ovoz o‘chirilgan
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      {orderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2421]/45 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-md bg-white rounded-2xl p-7 shadow-2xl overflow-hidden animate-pop-in">
            {orderModal.result.stars >= 2 && (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span
                    key={i}
                    className="animate-confetti absolute top-0 w-2 h-3 rounded-xs"
                    style={{
                      left: `${8 + i * 6.8}%`,
                      backgroundColor: i % 3 === 0 ? '#B08942' : i % 3 === 1 ? '#1B4D3E' : '#9E4B63',
                      animationDelay: `${i * 45}ms`,
                      ['--drift' as string]: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 8)}px`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="relative text-center">
              <p className="text-xs text-[#5A6B63]">
                Buyurtma {orderModal.order.number} · Natija
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1D2421]">
                {orderModal.result.stars === 3
                  ? 'Mukammal bajarildi!'
                  : orderModal.result.stars === 2
                  ? 'Yaxshi natija!'
                  : 'Qayta urinib ko‘ring'}
              </h2>

              <div className="mt-4 flex items-center justify-center gap-2">
                {[1, 2, 3].map((idx) => (
                  <Star
                    key={idx}
                    className={`w-8 h-8 transition-transform ${
                      idx <= orderModal.result.stars
                        ? 'text-[#B08942] fill-[#B08942] scale-105'
                        : 'text-[#D8DCDA]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="mt-4 text-sm text-[#4A5851] leading-relaxed">
                {orderModal.result.feedback}
              </p>

              <div className="mt-5 py-3 px-4 rounded-xl bg-[#F4F5F2] flex items-center justify-around text-sm tabular-nums">
                <div>
                  <p className="text-xs text-[#5A6B63]">Mos keldi</p>
                  <p className="font-semibold text-[#1D2421]">
                    {orderModal.result.matchedCount}/{orderModal.result.totalCount}
                  </p>
                </div>
                <div className="h-7 w-px bg-[#1D2421]/12" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#5A6B63]">Qo‘shilgan tanga</p>
                  <p className="font-semibold text-[#8C6D32]">+{orderModal.result.coinsEarned}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setOrderModal(null)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#1D2421] bg-white border border-[#1D2421]/14 hover:bg-[#F7F8F6] rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Davom etish
                </button>
                <button
                  type="button"
                  onClick={handleNextOrder}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors"
                >
                  Keyingi buyurtma
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 text-sm font-medium text-white bg-[#1D2421] rounded-lg shadow-lg animate-pop-in whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
