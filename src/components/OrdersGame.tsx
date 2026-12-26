import { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Circle, Coins, Star } from 'lucide-react';
import { getCategoryById, getTemplateById, ORDER_CHALLENGES, TEMPLATES } from '../data/catalog';
import { GameProgress, OrderChallenge, TemplateId } from '../types/invitation';

type OrderFilter = 'all' | 'pending' | 'done';

interface OrdersGameProps {
  progress: GameProgress;
  activeOrderId: string | null;
  onStartOrder: (order: OrderChallenge) => void;
  onOpenTemplate: (templateId: TemplateId) => void;
  onOpenFreeStudio: () => void;
}

export function OrdersGame({
  progress,
  activeOrderId,
  onStartOrder,
  onOpenTemplate,
  onOpenFreeStudio,
}: OrdersGameProps) {
  const [filter, setFilter] = useState<OrderFilter>('all');
  const completedCount = Object.keys(progress.completedOrders).length;
  const totalStars = Object.values(progress.completedOrders).reduce((acc, r) => acc + r.stars, 0);
  const maxStars = ORDER_CHALLENGES.length * 3;

  const filteredOrders = ORDER_CHALLENGES.filter((order) => {
    const done = Boolean(progress.completedOrders[order.id]);
    if (filter === 'pending') return !done;
    if (filter === 'done') return done;
    return true;
  });

  const realTemplates = TEMPLATES.filter((t) => Boolean(t.textureUrl));

  return (
    <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
      {/* Editorial Hero Section */}
      <section className="grid lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#1D2421]/10">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-sm text-[#5A6B63]">
            Taklifnoma ustaxonasi · 12 xil bayram va marosim
          </p>
          <h1
            className="font-[family-name:var(--font-display)] text-[clamp(2.1rem,4vw,3.35rem)] leading-[1.08] font-semibold text-[#1D2421]"
            style={{ textWrap: 'balance' }}
          >
            Haqiqiy qog‘oz texturesida nafis taklifnoma taxlang
          </h1>
          <p className="text-base text-[#4A5851] max-w-[60ch] leading-relaxed">
            Shaxsiy mehmon ismlari, skanerlanadigan xarita QR kodi, surat joylash, ikki tomonlama dizayn, metall zar va mum muhr bilan bezalgan realistik taklifnomalar tayyorlang.
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-5">
          <div className="flex items-center gap-6 text-sm tabular-nums">
            <div>
              <p className="text-xs text-[#5A6B63]">Tangalar</p>
              <p className="text-xl font-semibold text-[#1D2421] flex items-center gap-1.5 mt-0.5">
                <Coins className="w-4 h-4 text-[#B08942]" aria-hidden="true" />
                {progress.coins}
              </p>
            </div>
            <div className="h-8 w-px bg-[#1D2421]/12" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A6B63]">Yulduzlar</p>
              <p className="text-xl font-semibold text-[#1D2421] flex items-center gap-1.5 mt-0.5">
                <Star className="w-4 h-4 text-[#B08942] fill-[#B08942]" aria-hidden="true" />
                {totalStars}/{maxStars}
              </p>
            </div>
            <div className="h-8 w-px bg-[#1D2421]/12" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A6B63]">Bajarildi</p>
              <p className="text-xl font-semibold text-[#1D2421] flex items-center gap-1.5 mt-0.5">
                <Award className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
                {completedCount}/{ORDER_CHALLENGES.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenFreeStudio}
            className="px-5 py-2.5 text-sm font-medium text-[#1B4D3E] bg-white border border-[#1B4D3E]/25 rounded-lg hover:bg-[#1B4D3E]/5 transition-colors whitespace-nowrap shrink-0"
          >
            Erkin ustaxonada boshlash
          </button>
        </div>
      </section>

      {/* Quick Realistic Template Showcase */}
      <section className="pt-8 pb-9 border-b border-[#1D2421]/10">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1D2421]">
            Tayyor realistik shablonlar
          </h2>
          <p className="text-xs text-[#5A6B63]">Tanlab darhol ustaxonada oching</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {realTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onOpenTemplate(tpl.id)}
              className="group text-left bg-white rounded-xl border border-[#1D2421]/10 overflow-hidden hover:border-[#1B4D3E] hover:shadow-md transition-all"
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#ECEEE9]">
                <img
                  src={tpl.textureUrl}
                  alt={tpl.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <p className="px-2.5 py-2 text-xs font-medium text-[#1D2421] truncate">
                {tpl.name}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Order List */}
      <section className="pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[#1D2421]">
              Mijoz buyurtmalari
            </h2>
            <p className="text-sm text-[#5A6B63] tabular-nums mt-0.5">
              {ORDER_CHALLENGES.length} ta topshiriq · Qatoriga {progress.streak} g‘alaba
            </p>
          </div>

          <div className="inline-flex bg-[#E9ECE6] p-1 rounded-lg">
            {(
              [
                { id: 'all', label: 'Barchasi' },
                { id: 'pending', label: 'Yangi' },
                { id: 'done', label: 'Bajarilgan' },
              ] as { id: OrderFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === item.id
                    ? 'bg-white text-[#1D2421] shadow-xs'
                    : 'text-[#5A6B63] hover:text-[#1D2421]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-[#1D2421]/10 rounded-xl p-10 text-center">
            <p className="text-sm text-[#5A6B63]">
              Bu bo‘limda hozircha buyurtma yo‘q.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order) => {
              const cat = getCategoryById(order.category);
              const tpl = getTemplateById(cat.defaultTemplate);
              const result = progress.completedOrders[order.id];
              const isActive = activeOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className={`group flex flex-col justify-between bg-white rounded-xl overflow-hidden transition-all duration-200 ${
                    isActive
                      ? 'border border-[#1B4D3E] shadow-[0_12px_28px_-14px_rgba(27,77,62,0.3)]'
                      : 'border border-[#1D2421]/10 hover:border-[#1D2421]/25 hover:shadow-[0_10px_24px_-16px_rgba(29,36,33,0.22)]'
                  }`}
                >
                  {tpl.textureUrl ? (
                    <div className="h-24 w-full overflow-hidden bg-[#ECEDE8] border-b border-[#1D2421]/8">
                      <img
                        src={tpl.textureUrl}
                        alt={tpl.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-24 w-full flex items-center justify-center bg-[#F4F2EB] border-b border-[#1D2421]/8">
                      <div className="w-12 h-16 border-2 border-[#B08942]/80 rounded-t-full flex items-center justify-center">
                        <span className="font-[family-name:var(--font-display)] text-sm text-[#1B4D3E]">
                          {cat.defaultMonogram}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B63] tabular-nums">
                        <span>
                          {order.number}. {cat.label}
                        </span>
                        <span className="flex items-center gap-1 font-medium text-[#8C6D32]">
                          +{order.rewardCoins} tanga
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-[family-name:var(--font-display)] text-xl font-semibold text-[#1D2421] leading-snug">
                        {order.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A6B63]">
                        Mijoz: {order.clientName}
                      </p>

                      <p className="mt-3 text-sm text-[#4A5851] leading-relaxed">
                        {order.brief}
                      </p>

                      <ul className="mt-4 pt-4 border-t border-[#1D2421]/8 space-y-1.5">
                        {order.requirements.slice(0, 3).map((req) => (
                          <li key={req.id} className="flex items-center gap-2 text-xs text-[#4A5851]">
                            {result && result.stars === 3 ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-[#9AA59F] shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">{req.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#1D2421]/8">
                      <div className="flex items-center gap-1" aria-label={result ? `${result.stars} yulduz` : 'Bajarilmagan'}>
                        {[1, 2, 3].map((idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              result && idx <= result.stars
                                ? 'text-[#B08942] fill-[#B08942]'
                                : 'text-[#D4D8D5]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                        <span className="ml-1.5 text-xs text-[#5A6B63]">
                          {result ? `${result.matchedCount}/${result.totalCount} mos` : 'Yangi'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartOrder(order)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          result
                            ? 'text-[#1B4D3E] bg-[#1B4D3E]/8 hover:bg-[#1B4D3E]/15'
                            : 'text-white bg-[#1B4D3E] hover:bg-[#153D31]'
                        }`}
                      >
                        {result ? 'Qayta taxlash' : 'Boshlash'}
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
