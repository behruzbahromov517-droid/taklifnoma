export type InvitationCategory =
  | 'wedding'
  | 'kelin_salom'
  | 'birthday'
  | 'sunnat'
  | 'osh'
  | 'beshik'
  | 'yubiley'
  | 'graduation'
  | 'navruz'
  | 'dinner'
  | 'business'
  | 'meetup';

export type TemplateId =
  | 'botanical'
  | 'samarkand'
  | 'confetti'
  | 'artdeco'
  | 'blossom'
  | 'laurel'
  | 'arch'
  | 'minimal';

export type FrameStyle =
  | 'double'
  | 'ornate'
  | 'corners'
  | 'arch'
  | 'scallop'
  | 'minimal';

export type FontStyle =
  | 'fraunces'
  | 'cormorant'
  | 'playfair'
  | 'bricolage'
  | 'jakarta';

export type PaletteId =
  | 'ivory_emerald'
  | 'samarkand_blue'
  | 'midnight_brass'
  | 'forest_champagne'
  | 'blossom_sage'
  | 'sand_charcoal';

export type CardFormat = 'portrait' | 'square' | 'landscape';

export type DeskSurfaceId = 'linen' | 'wood' | 'marble' | 'slate';

export type FoilAccentId = 'gold' | 'silver' | 'rose' | 'bronze';

export type PhotoFrameShape = 'circle' | 'arch' | 'rounded';

export type CardSide = 'front' | 'back';

export type StickerType =
  | 'ring'
  | 'flower'
  | 'tulip'
  | 'star'
  | 'cake'
  | 'cap'
  | 'heart'
  | 'crescent'
  | 'rosette'
  | 'butterfly'
  | 'laurel'
  | 'teapot'
  | 'lantern'
  | 'ribbon'
  | 'crown'
  | 'leaf';

export type SealColorId =
  | 'emerald'
  | 'burgundy'
  | 'brass'
  | 'navy'
  | 'bronze'
  | 'plum';

export type EnvelopeLinerId = 'plain' | 'striped' | 'botanical' | 'geometric';

export type TextAlignMode = 'center' | 'left';

export type TabView = 'orders' | 'studio' | 'envelope' | 'saved';

export interface PaletteTheme {
  id: PaletteId;
  name: string;
  bg: string;
  bgSecondary: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  envelope: string;
  envelopeFlap: string;
  envelopeText: string;
  isDark: boolean;
}

export interface FoilAccentOption {
  id: FoilAccentId;
  name: string;
  solid: string;
  highlight: string;
  shadow: string;
  gradientCss: string;
}

export interface DeskSurfaceOption {
  id: DeskSurfaceId;
  name: string;
  className: string;
  isDark: boolean;
}

export interface FontOption {
  id: FontStyle;
  name: string;
  mood: string;
  displayClass: string;
  canvasFamily: string;
}

export interface TemplateOption {
  id: TemplateId;
  name: string;
  subtitle: string;
  recommendedCategory: InvitationCategory;
  defaultPalette: PaletteId;
  defaultFrame: FrameStyle;
  defaultFont: FontStyle;
  textureUrl?: string;
  textureIsDark?: boolean;
  textureTextColor?: string;
  textureMutedColor?: string;
  textureAccentColor?: string;
}

export interface StickerDefinition {
  type: StickerType;
  name: string;
  category: string;
  unlockCost: number;
}

export interface PlacedSticker {
  id: string;
  type: StickerType;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number; // 0.55..2.0
  rotation: number; // degrees
  color?: string;
}

export interface SealColorOption {
  id: SealColorId;
  name: string;
  fill: string;
  highlight: string;
  shadow: string;
  text: string;
}

export interface CategoryMeta {
  id: InvitationCategory;
  label: string;
  defaultKicker: string;
  defaultTitle: string;
  defaultHosts: string;
  defaultDate: string;
  defaultTime: string;
  defaultVenue: string;
  defaultMessage: string;
  defaultNote: string;
  defaultMonogram: string;
  defaultTemplate: TemplateId;
  defaultPalette: PaletteId;
  defaultFrame: FrameStyle;
  defaultFont: FontStyle;
  defaultSeal: SealColorId;
  defaultFoil: FoilAccentId;
  defaultDressCode: string;
  defaultSchedule: string;
  defaultRsvpPhone: string;
  suggestedStickers: StickerType[];
}

export interface InvitationCard {
  id: string;
  category: InvitationCategory;
  templateId: TemplateId;
  paletteId: PaletteId;
  frameStyle: FrameStyle;
  fontStyle: FontStyle;
  textAlign: TextAlignMode;
  format: CardFormat;
  realisticPaper: boolean;
  foilAccent: FoilAccentId;
  deskSurface: DeskSurfaceId;
  photoDataUrl?: string;
  photoShape: PhotoFrameShape;
  kicker: string;
  guestName: string;
  guestList: string[];
  title: string;
  titleScale: number; // 0.78..1.25
  textColorOverride?: string;
  hosts: string;
  date: string;
  time: string;
  venue: string;
  message: string;
  note: string;
  // Back side details
  backHeading: string;
  dressCode: string;
  schedule: string;
  rsvpPhone: string;
  locationUrl: string;
  showQr: boolean;
  backNote: string;
  // Seal & envelope
  sealColor: SealColorId;
  sealMonogram: string;
  sealStamped: boolean;
  envelopeLiner: EnvelopeLinerId;
  stickers: PlacedSticker[];
  updatedAt: number;
}

export interface OrderRequirement {
  id: string;
  label: string;
  check: (card: InvitationCard) => boolean;
}

export interface OrderChallenge {
  id: string;
  number: string;
  clientName: string;
  title: string;
  brief: string;
  hint: string;
  category: InvitationCategory;
  rewardCoins: number;
  mustStampSeal: boolean;
  requirements: OrderRequirement[];
  starterCategoryPreset: InvitationCategory;
}

export interface OrderResult {
  orderId: string;
  stars: number;
  matchedCount: number;
  totalCount: number;
  coinsEarned: number;
  completedAt: number;
  feedback: string;
}

export interface GameProgress {
  coins: number;
  streak: number;
  completedOrders: Record<string, OrderResult>;
  unlockedStickers: StickerType[];
  soundEnabled: boolean;
}
