import { useState } from 'react';
import { Copy, Download, FileText, Mail, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { getCategoryById } from '../data/catalog';
import { InvitationCard } from '../types/invitation';
import { LiveCard } from './LiveCard';

interface SavedGalleryProps {
  cards: InvitationCard[];
  onEdit: (card: InvitationCard) => void;
  onPreviewEnvelope: (card: InvitationCard) => void;
  onCopyText: (card: InvitationCard) => void;
  onDuplicate: (card: InvitationCard) => void;
  onDelete: (id: string) => void;
  onDownload: (card: InvitationCard) => void;
  onCreateNew: () => void;
}

type GalleryFilter = 'all' | 'wedding' | 'family' | 'celebration' | 'official';

export function SavedGallery({
  cards,
  onEdit,
  onPreviewEnvelope,
  onCopyText,
  onDuplicate,
  onDelete,
  onDownload,
  onCreateNew,
}: SavedGalleryProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<GalleryFilter>('all');

  const filtered = cards.filter((item) => {
    if (group === 'wedding' && !['wedding', 'kelin_salom'].includes(item.category)) return false;
    if (group === 'family' && !['sunnat', 'osh', 'beshik', 'yubiley'].includes(item.category)) return false;
    if (group === 'celebration' && !['birthday', 'navruz', 'graduation', 'dinner'].includes(item.category)) return false;
    if (group === 'official' && !['business', 'meetup'].includes(item.category)) return false;

    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.hosts.toLowerCase().includes(q) ||
      item.venue.toLowerCase().includes(q) ||
      getCategoryById(item.category).label.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#1D2421]/10">
        <div>
          <p className="text-xs text-[#5A6B63] tabular-nums">
            Saqlangan ishlar · {cards.length} ta taklifnoma
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold text-[#1D2421]">
            Mening taklifnomalarim
          </h1>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Yangi taklifnoma
        </button>
      </div>

      {/* Filter & Search Bar */}
      {cards.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 bg-[#E9ECE6] p-1 rounded-lg">
            {(
              [
                { id: 'all', label: 'Hammasi' },
                { id: 'wedding', label: 'To‘y' },
                { id: 'family', label: 'Milliy' },
                { id: 'celebration', label: 'Bayram' },
                { id: 'official', label: 'Rasmiy' },
              ] as { id: GalleryFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setGroup(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  group === item.id
                    ? 'bg-white text-[#1D2421] shadow-xs'
                    : 'text-[#5A6B63] hover:text-[#1D2421]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5A6B63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qidirish..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#1D2421]/14 rounded-lg text-[#1D2421]"
            />
          </div>
        </div>
      )}

      {cards.length === 0 ? (
        <div className="mt-12 bg-white border border-[#1D2421]/10 rounded-2xl p-12 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[#1D2421]">
            Hozircha saqlangan taklifnomalar yo‘q
          </h2>
          <p className="mt-2 text-sm text-[#5A6B63] max-w-md mx-auto">
            Ustaxonada o‘zingizga yoqqan taklifnomani tayyorlab, «Saqlash» tugmasini bosing — u shu yerda saqlanadi.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#153D31] rounded-lg transition-colors"
          >
            Birinchi taklifnomani yaratish
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 bg-white border border-[#1D2421]/10 rounded-2xl p-10 text-center">
          <p className="text-sm text-[#5A6B63]">Qidiruv bo‘yicha taklifnoma topilmadi.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((item) => {
            const cat = getCategoryById(item.category);
            return (
              <article
                key={item.id}
                className="flex flex-col bg-white border border-[#1D2421]/10 rounded-2xl overflow-hidden hover:shadow-[0_14px_30px_-18px_rgba(29,36,33,0.28)] transition-shadow"
              >
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="bg-[#ECEDE8] paper-grain p-6 flex items-center justify-center cursor-pointer"
                  aria-label={`${item.title} taklifnomasini tahrirlash`}
                >
                  <div className="w-[180px] transition-transform duration-200 hover:scale-[1.03]">
                    <LiveCard card={item} compact />
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#5A6B63] tabular-nums">
                      {cat.label}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {item.date}
                    </p>
                    <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-[#1D2421] truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4A5851] truncate">{item.hosts}</p>
                  </div>

                  <div className="pt-3 border-t border-[#1D2421]/8 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B4D3E] hover:bg-[#1B4D3E]/8 rounded-md transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        onClick={() => onPreviewEnvelope(item)}
                        className="p-1.5 text-[#4A5851] hover:bg-[#F4F5F2] rounded-md transition-colors"
                        title="Konvertda ko‘rish"
                        aria-label="Konvertda ko‘rish"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyText(item)}
                        className="p-1.5 text-[#4A5851] hover:bg-[#F4F5F2] rounded-md transition-colors"
                        title="Matnni nusxalash"
                        aria-label="Matnni nusxalash"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(item)}
                        className="p-1.5 text-[#4A5851] hover:bg-[#F4F5F2] rounded-md transition-colors"
                        title="PNG yuklab olish"
                        aria-label="PNG yuklab olish"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(item)}
                        className="p-1.5 text-[#4A5851] hover:bg-[#F4F5F2] rounded-md transition-colors"
                        title="Nusxa olish"
                        aria-label="Nusxa olish"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 text-[#8C2F39] hover:bg-[#8C2F39]/10 rounded-md transition-colors"
                      title="O‘chirish"
                      aria-label="O‘chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
