import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
import {
  formatDateShort,
  formatDecimal,
  formatHour,
  formatMinutes,
  formatNumber,
} from '../utils/format';

interface StoryViewProps {
  data: WrappedData;
  onExitStory: () => void;
}

export function StoryView({ data, onExitStory }: StoryViewProps) {
  const [index, setIndex] = useState(0);

  const topPerson = data.people.topPersonal[0];
  const topWord = data.content.wordCloud[0];
  const topEmoji = data.content.topEmojis[0];

  const slides = [
    {
      kicker: `WhatsApp Wrapped ${data.meta.year}`,
      title: `${formatNumber(data.meta.totalMessages)} Pesan Terkirim`,
      detail: `Sepanjang ${formatDateShort(data.meta.dateRange.start)} hingga ${formatDateShort(data.meta.dateRange.end)}, kamu aktif mengobrol selama ${data.volume.totalDaysActive} hari.`,
      stat: `${formatDecimal(data.volume.avgMessagesPerDay)} pesan / hari`,
    },
    {
      kicker: 'Ritme Harian',
      title: `Jam ${formatHour(data.volume.peakHour.hour)} Paling Ramai`,
      detail: `Total ${formatNumber(data.volume.peakHour.count)} pesan tercatat di jam tersebut. Hari tersibukmu jatuh pada ${formatDateShort(data.volume.peakDay.date)} dengan ${formatNumber(data.volume.peakDay.count)} pesan.`,
      stat: `Streak terpanjang: ${data.dynamics.streak.longest} hari`,
    },
    {
      kicker: 'Kontak Paling Sering',
      title: topPerson ? topPerson.name : 'Belum ada kontak dominan',
      detail: topPerson
        ? `Menyumbang ${formatNumber(topPerson.count)} pesan (${formatDecimal(topPerson.percentage)}% dari total chat) dengan rata-rata balasan ${formatMinutes(topPerson.avgReplyTimeMin ?? 0)}.`
        : 'Tidak ada data kontak personal yang cukup.',
      stat: `${data.people.totalUniqueContacts} kontak · ${data.people.totalGroups} grup`,
    },
    {
      kicker: 'Ciri Khas Kata & Emoji',
      title: topWord ? `"${topWord.word}"` : 'Gaya Chat Unik',
      detail: topWord
        ? `Kata "${topWord.word}" muncul ${formatNumber(topWord.count)} kali. ${topEmoji ? `Emoji andalanmu adalah ${topEmoji.emoji} (${formatNumber(topEmoji.count)}x).` : ''}`
        : 'Analisis kosakata selesai diproses.',
      stat: `${formatNumber(data.content.totalWords)} total kata`,
    },
    {
      kicker: 'Kecepatan & Gaya',
      title: `Rata-rata Balas ${formatMinutes(data.dynamics.avgReplyTimeMinutes)}`,
      detail: `Tingkat balasanmu mencapai ${formatDecimal(data.dynamics.responseRate)}%, dengan sentimen positif sebesar ${data.sentiment.positive}%.`,
      stat: data.style.usesFormalLanguage ? 'Gaya Bahasa: Formal' : 'Gaya Bahasa: Kasual',
    },
  ];

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(slides.length - 1, i + 1));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const current = slides[index];

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-[#1E3A8A] text-white rounded-2xl p-6 sm:p-10 shadow-lg space-y-8">
        {/* Progress bars */}
        <div className="flex gap-1.5" role="tablist" aria-label="Slide Wrapped">
          {slides.map((slide, i) => (
            <button
              key={slide.kicker}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}: ${slide.kicker}`}
              className="flex-1 py-2 group"
            >
              <span
                className={`block h-1.5 w-full rounded-full transition-colors duration-200 ${
                  i <= index ? 'bg-[#F59E0B]' : 'bg-white/25 group-hover:bg-white/40'
                }`}
              />
            </button>
          ))}
        </div>

        <div className="min-h-[220px] flex flex-col justify-center space-y-4">
          <p className="font-mono-heading text-xs uppercase tracking-widest text-amber-300 font-semibold">
            {current.kicker}
          </p>
          <h2 className="font-mono-heading text-3xl sm:text-4xl font-bold leading-tight">
            {current.title}
          </h2>
          <p className="text-blue-100 text-base leading-relaxed">{current.detail}</p>
          <div className="pt-2">
            <span className="inline-block font-mono-heading text-sm font-semibold bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-lg text-amber-200">
              {current.stat}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/15">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium disabled:opacity-40 transition-colors duration-150"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <span className="font-mono-heading text-xs text-blue-200">
            {index + 1} / {slides.length}
          </span>

          {index < slides.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-500 text-white text-sm font-semibold transition-colors duration-150"
            >
              <span>Lanjut</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onExitStory}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-500 text-white text-sm font-semibold transition-colors duration-150"
            >
              <span>Buka Dashboard</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
