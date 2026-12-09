import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  LayoutDashboard,
  MessageSquare,
  ReceiptText,
  RotateCcw,
  Zap,
  Flame,
} from 'lucide-react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
import {
  computeChatCode,
  formatHour24,
  getBookComparison,
  getPeakHourPersona,
} from '../utils/chatCode';
import {
  DAY_NAMES_SHORT,
  formatDateShort,
  formatDecimal,
  formatMinutes,
  formatMonthLabel,
  formatNumber,
} from '../utils/format';

interface WrappedExperienceProps {
  data: WrappedData;
  onOpenReceipt: () => void;
  onOpenDashboard: () => void;
  onReset: () => void;
}

const SLIDE_META = [
  {
    id: 'chat-code',
    label: 'Kode Chat',
    gradient: 'from-[#163686] via-[#0F4C81] to-[#0D5D56]',
  },
  {
    id: 'top-yapper',
    label: 'Paling Aktif',
    gradient: 'from-[#0D5944] via-[#0F4C5C] to-[#0B2D48]',
  },
  {
    id: 'speed-streak',
    label: 'Kecepatan & Streak',
    gradient: 'from-[#1E1B4B] via-[#312E81] to-[#0F3460]',
  },
  {
    id: 'peak-hour',
    label: 'Jam Puncak',
    gradient: 'from-[#4C1D95] via-[#6D28D9] to-[#78350F]',
  },
  {
    id: 'emojis-vibe',
    label: 'Emoji & Momen',
    gradient: 'from-[#064E3B] via-[#0F5132] to-[#3F6212]',
  },
] as const;

export function WrappedExperience({
  data,
  onOpenReceipt,
  onOpenDashboard,
  onReset,
}: WrappedExperienceProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const chatCode = computeChatCode(data);
  const peakPersona = getPeakHourPersona(data.volume.peakHour.hour);
  const yappers = data.people.topPersonal.slice(0, 4);
  const topYapper = yappers[0];

  const maxHourCount = Math.max(1, ...data.volume.byHour);
  const sortedHours = [...data.volume.byHour]
    .map((count, hour) => ({ hour, count }))
    .sort((a, b) => b.count - a.count);
  const secondaryPeakHours = new Set(sortedHours.slice(1, 5).map((h) => h.hour));

  // Top weekday
  let topDayIdx = 0;
  data.volume.byDayOfWeek.forEach((cnt, idx) => {
    if (cnt > data.volume.byDayOfWeek[topDayIdx]) topDayIdx = idx;
  });

  // 12-month momentum
  const yearStr = String(data.meta.year);
  const months12 = Array.from({ length: 12 }, (_, idx) => {
    const m = String(idx + 1).padStart(2, '0');
    const key = `${yearStr}-${m}`;
    const fallbackEntry = Object.entries(data.volume.byMonth).find(([k]) =>
      k.endsWith(`-${m}`)
    );
    const count = data.volume.byMonth[key] ?? fallbackEntry?.[1] ?? 0;
    return {
      key: fallbackEntry?.[0] ?? key,
      short: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx],
      count,
    };
  });
  const maxMonthCount = Math.max(1, ...months12.map((m) => m.count));
  const peakMonth = months12.reduce(
    (best, curr) => (curr.count > best.count ? curr : best),
    months12[0]
  );

  const topEmoji = data.content.topEmojis[0];
  const laughs = data.content.laughsCount ?? 0;
  const hearts = data.content.heartsCount ?? 0;

  const prev = () => setSlideIndex((i) => Math.max(0, i - 1));
  const next = () => setSlideIndex((i) => Math.min(SLIDE_META.length - 1, i + 1));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentMeta = SLIDE_META[slideIndex];

  return (
    <div className="min-h-screen bg-[#070B14] text-white flex flex-col items-center justify-center px-3 py-5 sm:py-8">
      {/* Top quick actions outside card */}
      <div className="w-full max-w-[440px] flex items-center justify-between gap-2 mb-3 px-1">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ganti File</span>
        </button>

        <button
          type="button"
          onClick={onOpenDashboard}
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 rounded-lg transition-colors"
        >
          <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Statistik Lengkap</span>
        </button>
      </div>

      {/* Main Story Card Frame */}
      <div className="w-full max-w-[440px] rounded-[28px] overflow-hidden border border-white/15 bg-[#0B101B] shadow-2xl shadow-black/60">
        <div
          className={`relative bg-gradient-to-br ${currentMeta.gradient} p-5 sm:p-6 transition-all duration-500`}
        >
          {/* Decorative subtle ring */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full border border-white/10"
          />

          {/* Top Progress Bars */}
          <div className="relative z-10 flex gap-1.5 mb-4" role="tablist" aria-label="Slide Wrapped">
            {SLIDE_META.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Slide ${idx + 1}: ${s.label}`}
                className="flex-1 py-1.5 group"
              >
                <span
                  className={`block h-1 w-full rounded-full transition-colors duration-200 ${
                    idx <= slideIndex ? 'bg-white' : 'bg-white/30 group-hover:bg-white/50'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Card Header Pill + Receipt Button */}
          <div className="relative z-10 flex items-center justify-between gap-2 mb-6">
            <span className="font-mono-heading text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/90">
              WHATSAPP WRAPPED {data.meta.year}
            </span>

            <button
              type="button"
              onClick={onOpenReceipt}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/75 hover:bg-slate-950 border border-white/15 text-xs font-semibold text-white shadow-md transition-colors"
            >
              <ReceiptText className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>Struk</span>
            </button>
          </div>

          {/* SLIDE 1: CHAT CODE */}
          {slideIndex === 0 && (
            <div className="relative z-10 space-y-5 min-h-[430px] flex flex-col justify-between">
              <div className="text-center space-y-2.5">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-400 p-[2px] shadow-lg shadow-emerald-400/30">
                  <div className="w-full h-full rounded-[14px] bg-[#0B2A3C] flex items-center justify-center">
                    <MessageSquare className="w-7 h-7 text-emerald-300" aria-hidden="true" />
                  </div>
                </div>

                <p className="font-mono-heading text-[10px] tracking-[0.18em] uppercase text-lime-300 font-semibold pt-1">
                  KODE CHAT {data.meta.year} &mdash; PUNYAMU APA?
                </p>

                <h2 className="font-mono-heading text-4xl sm:text-[42px] font-bold tracking-widest text-white">
                  {chatCode.code}
                </h2>

                <p className="text-xl font-bold text-white">{chatCode.archetype}</p>
                <p className="text-xs text-blue-100/85 italic max-w-xs mx-auto">
                  &ldquo;{chatCode.tagline}&rdquo;
                </p>

                <div className="pt-1">
                  <span className="inline-block font-mono-heading text-[10px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full border border-lime-400/50 bg-lime-400/10 text-lime-300">
                    {chatCode.rarityLabel}
                  </span>
                </div>
              </div>

              {/* 3-stat strip */}
              <div className="grid grid-cols-3 rounded-xl bg-white/10 border border-white/15 divide-x divide-white/15 py-2.5 text-center">
                <div>
                  <p className="font-mono-heading text-base font-bold text-white">
                    {formatNumber(data.meta.totalMessages)}
                  </p>
                  <p className="text-[10px] tracking-wider uppercase text-amber-300 font-semibold">
                    Pesan
                  </p>
                </div>
                <div>
                  <p className="font-mono-heading text-base font-bold text-white">
                    {formatHour24(data.volume.peakHour.hour)}
                  </p>
                  <p className="text-[10px] tracking-wider uppercase text-amber-300 font-semibold">
                    Jam Puncak
                  </p>
                </div>
                <div>
                  <p className="font-mono-heading text-base font-bold text-white">
                    {data.dynamics.streak.longest} Hari
                  </p>
                  <p className="text-[10px] tracking-wider uppercase text-amber-300 font-semibold">
                    Streak
                  </p>
                </div>
              </div>

              {/* 2x2 Trait grid */}
              <div className="grid grid-cols-2 gap-2">
                {chatCode.traits.map((trait) => (
                  <div
                    key={trait.letter + trait.label}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white/10 border border-white/15"
                  >
                    <span className="font-mono-heading font-bold text-sm text-lime-300">
                      {trait.letter}
                    </span>
                    <span className="text-xs font-medium text-white truncate">
                      {trait.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE 2: TOP YAPPER */}
          {slideIndex === 1 && (
            <div className="relative z-10 space-y-5 min-h-[430px] flex flex-col justify-between">
              <div>
                <p className="font-mono-heading text-[11px] uppercase tracking-widest text-lime-300 font-semibold">
                  SIAPA YANG PALING RAMAI?
                </p>
                <h2 className="font-mono-heading text-5xl font-bold tracking-tight text-white mt-1">
                  {formatNumber(data.meta.totalMessages)}
                </h2>
                <p className="text-sm font-medium text-emerald-100 mt-1">
                  pesan · {getBookComparison(data.content.totalWords)}
                </p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-3.5">
                <p className="font-mono-heading text-[11px] uppercase tracking-wider text-lime-300 font-semibold">
                  PALING AKTIF: {topYapper ? `${topYapper.name.toUpperCase()} (${Math.round(topYapper.percentage)}%)` : '-'}
                </p>

                <div className="space-y-3">
                  {yappers.map((person, idx) => (
                    <div key={person.name} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-white truncate">
                          {idx === 0 ? (
                            <Crown className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                          ) : (
                            <span className="font-mono-heading text-xs text-slate-300">
                              {idx + 1}.
                            </span>
                          )}
                          <span className="truncate">{person.name}</span>
                        </span>
                        <span className="font-mono-heading text-xs font-bold text-lime-300">
                          {Math.round(person.percentage)}%
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                        <div
                          style={{ width: `${Math.max(5, Math.round(person.percentage))}%` }}
                          className={`h-full rounded-full ${
                            idx === 0 ? 'bg-emerald-400' : 'bg-sky-400'
                          }`}
                        />
                      </div>

                      <p className="text-[11px] text-slate-200/80 font-mono-heading">
                        {formatNumber(person.count)} pesan
                        {person.wordCount !== undefined
                          ? ` · ${formatNumber(person.wordCount)} kata`
                          : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
                  <p className="font-mono-heading text-[10px] uppercase tracking-wider text-lime-300 font-semibold">
                    HARI AKTIF
                  </p>
                  <p className="font-mono-heading text-xl font-bold text-white mt-0.5">
                    {data.volume.totalDaysActive} hari
                  </p>
                  <p className="text-[11px] text-slate-200/80">
                    {formatNumber(data.content.totalWords)} kata
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
                  <p className="font-mono-heading text-[10px] uppercase tracking-wider text-lime-300 font-semibold">
                    MEDIA &amp; VOICE NOTE
                  </p>
                  <p className="font-mono-heading text-xl font-bold text-white mt-0.5">
                    {formatNumber(data.media.totalMedia)}
                  </p>
                  <p className="text-[11px] text-slate-200/80">
                    {formatNumber(data.media.voiceNotes)} voice note
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 3: SPEED & STREAK */}
          {slideIndex === 2 && (
            <div className="relative z-10 space-y-5 min-h-[430px] flex flex-col justify-between">
              <div>
                <p className="font-mono-heading text-[11px] uppercase tracking-widest text-amber-300 font-semibold">
                  KECEPATAN &amp; KONSISTENSI
                </p>
                <h2 className="font-mono-heading text-4xl sm:text-5xl font-bold text-white mt-1">
                  {formatMinutes(data.dynamics.avgReplyTimeMinutes)}
                </h2>
                <p className="text-sm text-indigo-100 mt-1">
                  rata-rata waktu balas · {formatDecimal(data.dynamics.responseRate)}% pesan dibalas
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-1">
                  <Flame className="w-5 h-5 text-amber-300" aria-hidden="true" />
                  <p className="font-mono-heading text-2xl font-bold text-white pt-1">
                    {data.dynamics.streak.longest} hari
                  </p>
                  <p className="text-xs text-indigo-100/80">Streak terpanjang berturut-turut</p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-1">
                  <Zap className="w-5 h-5 text-cyan-300" aria-hidden="true" />
                  <p className="font-mono-heading text-2xl font-bold text-white pt-1">
                    {formatMinutes(data.dynamics.medianReplyTimeMinutes)}
                  </p>
                  <p className="text-xs text-indigo-100/80">Median kecepatan balas</p>
                </div>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
                <p className="font-mono-heading text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                  SOROTAN UTAMA
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-indigo-100">Balasan Tercepat</span>
                  <span className="font-mono-heading font-bold text-white">
                    {data.people.fastestReply ? data.people.fastestReply.name : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-indigo-100">Rata-rata / Hari</span>
                  <span className="font-mono-heading font-bold text-white">
                    {formatDecimal(data.volume.avgMessagesPerDay)} pesan
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-indigo-100">Gaya Bahasa</span>
                  <span className="font-mono-heading font-bold text-white">
                    {data.style.usesFormalLanguage ? 'Formal' : 'Kasual'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: PEAK CHAOS HOUR */}
          {slideIndex === 3 && (
            <div className="relative z-10 space-y-5 min-h-[430px] flex flex-col justify-between">
              <div>
                <p className="font-mono-heading text-[11px] uppercase tracking-widest text-amber-300 font-semibold">
                  JAM PALING RAMAI
                </p>
                <h2 className="font-mono-heading text-5xl font-bold text-white mt-1">
                  {formatHour24(data.volume.peakHour.hour)}
                </h2>
                <p className="text-lg font-bold text-white mt-1">{peakPersona.title}</p>
                <p className="text-xs text-purple-100/85">{peakPersona.subtitle}</p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono-heading uppercase tracking-wider text-white/80 font-semibold">
                    RITME CHAT 24 JAM
                  </span>
                  <span className="font-mono-heading text-amber-300 font-semibold">
                    {hoveredHour !== null
                      ? `${formatHour24(hoveredHour)}: ${formatNumber(data.volume.byHour[hoveredHour])}`
                      : `${formatNumber(data.volume.peakHour.count)} pesan`}
                  </span>
                </div>

                <div className="h-32 flex items-end gap-[3px] pt-2">
                  {data.volume.byHour.map((count, hour) => {
                    const heightPct =
                      count > 0 ? Math.max(8, Math.round((count / maxHourCount) * 100)) : 5;
                    const isPeak = hour === data.volume.peakHour.hour;
                    const isSecondary = secondaryPeakHours.has(hour);

                    return (
                      <button
                        key={hour}
                        type="button"
                        onMouseEnter={() => setHoveredHour(hour)}
                        onFocus={() => setHoveredHour(hour)}
                        onMouseLeave={() => setHoveredHour(null)}
                        aria-label={`${formatHour24(hour)}: ${formatNumber(count)} pesan`}
                        className="flex-1 h-full flex items-end"
                      >
                        <span
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-sm transition-all duration-150 ${
                            isPeak
                              ? 'bg-amber-300'
                              : isSecondary
                              ? 'bg-rose-400'
                              : 'bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-between font-mono-heading text-[10px] text-white/70">
                  <span>00:00</span>
                  <span>12:00</span>
                  <span>23:00</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
                  <p className="font-mono-heading text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                    HARI TERAMAI
                  </p>
                  <p className="font-mono-heading text-base font-bold text-white mt-0.5 truncate">
                    {data.volume.peakDay.date
                      ? formatDateShort(data.volume.peakDay.date)
                      : '-'}
                  </p>
                  <p className="text-[11px] text-white/75">
                    {formatNumber(data.volume.peakDay.count)} pesan
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
                  <p className="font-mono-heading text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                    HARI FAVORIT
                  </p>
                  <p className="font-mono-heading text-base font-bold text-white mt-0.5">
                    {DAY_NAMES_SHORT[topDayIdx]}
                  </p>
                  <p className="text-[11px] text-white/75">
                    {formatNumber(data.volume.byDayOfWeek[topDayIdx])} pesan
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 5: EMOJIS & MOMENTUM */}
          {slideIndex === 4 && (
            <div className="relative z-10 space-y-4 min-h-[430px] flex flex-col justify-between">
              <div>
                <p className="font-mono-heading text-[11px] uppercase tracking-widest text-amber-300 font-semibold">
                  EMOJI ANDALAN &amp; MOMENTUM
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-4xl leading-none" aria-hidden="true">
                    {topEmoji ? topEmoji.emoji : '✨'}
                  </span>
                  <span className="font-mono-heading text-4xl sm:text-5xl font-bold text-white">
                    {topEmoji ? `${formatNumber(topEmoji.count)}×` : '0×'}
                  </span>
                </div>

                {/* Top 5 emoji pills */}
                <div className="grid grid-cols-5 gap-1.5 mt-3">
                  {data.content.topEmojis.slice(0, 5).map((item, idx) => (
                    <div
                      key={item.unicode + item.emoji}
                      className={`rounded-xl py-2 px-1 text-center border ${
                        idx === 0
                          ? 'bg-white/15 border-amber-300/70'
                          : 'bg-white/10 border-white/15'
                      }`}
                    >
                      <span className="text-lg block leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="font-mono-heading text-[10px] font-bold text-white mt-1 block">
                        {formatNumber(item.count)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 12-month momentum chart */}
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono-heading uppercase tracking-wider text-white/85 font-semibold">
                    BULAN PUNCAK: {formatMonthLabel(peakMonth.key).toUpperCase()} ({formatNumber(peakMonth.count)})
                  </span>
                  {hoveredMonth && (
                    <span className="font-mono-heading text-amber-300 font-semibold">
                      {hoveredMonth}
                    </span>
                  )}
                </div>

                <div className="h-28 flex items-end gap-1.5 pt-2">
                  {months12.map((m) => {
                    const heightPct =
                      m.count > 0 ? Math.max(8, Math.round((m.count / maxMonthCount) * 100)) : 5;
                    const isPeak = m.key === peakMonth.key && m.count > 0;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onMouseEnter={() =>
                          setHoveredMonth(`${formatMonthLabel(m.key)}: ${formatNumber(m.count)}`)
                        }
                        onMouseLeave={() => setHoveredMonth(null)}
                        aria-label={`${formatMonthLabel(m.key)}: ${formatNumber(m.count)} pesan`}
                        className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                      >
                        <div className="w-full flex-1 flex items-end">
                          <span
                            style={{ height: `${heightPct}%` }}
                            className={`w-full rounded-t-sm transition-colors duration-150 ${
                              isPeak ? 'bg-amber-300' : 'bg-emerald-400 hover:bg-emerald-300'
                            }`}
                          />
                        </div>
                        <span className="font-mono-heading text-[9px] text-white/75">
                          {m.short}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Energy breakdown */}
              <div className="rounded-xl bg-white/10 border border-white/15 p-3.5">
                <p className="font-mono-heading text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                  KOMPOSISI ENERGI
                </p>
                <p className="text-sm font-medium text-white mt-0.5 font-mono-heading">
                  {formatNumber(laughs)} tawa · {formatNumber(hearts)} hati ·{' '}
                  {formatNumber(data.content.questionCount)} pertanyaan
                </p>
              </div>
            </div>
          )}

          {/* Card Footer Watermark + CTA */}
          <div className="relative z-10 flex items-center justify-between gap-2 pt-5 mt-5 border-t border-white/15">
            <span className="font-mono-heading text-[11px] font-semibold text-white/85">
              creator by : revand bieberr
            </span>

            <button
              type="button"
              onClick={onReset}
              className="px-3 py-1 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-mono-heading font-bold text-[10px] uppercase tracking-wider transition-colors"
            >
              BUAT PUNYAMU
            </button>
          </div>
        </div>

        {/* Bottom Navigation Bar */}
        <div className="bg-[#0B101B] px-5 py-3.5 flex items-center justify-between border-t border-white/10">
          <button
            type="button"
            onClick={prev}
            disabled={slideIndex === 0}
            aria-label="Slide sebelumnya"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <span className="font-mono-heading text-xs font-semibold text-slate-200">
            {slideIndex + 1} / {SLIDE_META.length} · {currentMeta.label}
          </span>

          <button
            type="button"
            onClick={next}
            disabled={slideIndex === SLIDE_META.length - 1}
            aria-label="Slide berikutnya"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
