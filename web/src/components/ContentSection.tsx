import {
  MessageCircle,
  Image as ImageIcon,
  Video,
  Mic,
  FileText,
  Link2,
  Sticker,
  Smile,
  Hash,
} from 'lucide-react';
import type {
  ContentMetrics,
  MediaMetrics,
  SentimentMetrics,
  StyleMetrics,
} from '@whatsapp-wrapped/shared';
import { formatDecimal, formatNumber } from '../utils/format';

interface ContentSectionProps {
  content: ContentMetrics;
  media: MediaMetrics;
  sentiment: SentimentMetrics;
  style: StyleMetrics;
}

const PUNCTUATION_LABELS: Record<StyleMetrics['punctuationStyle'], string> = {
  minimal: 'Minimalis',
  standard: 'Standar',
  expressive: 'Ekspresif',
  mixed: 'Campuran',
};

export function ContentSection({
  content,
  media,
  sentiment,
  style,
}: ContentSectionProps) {
  const totalSentiment = Math.max(1, sentiment.positive + sentiment.neutral + sentiment.negative);
  const posPct = Math.round((sentiment.positive / totalSentiment) * 100);
  const neuPct = Math.round((sentiment.neutral / totalSentiment) * 100);
  const negPct = Math.max(0, 100 - posPct - neuPct);

  const mediaItems = [
    { label: 'Stiker', count: media.stickers, icon: Sticker },
    { label: 'Foto', count: media.photos, icon: ImageIcon },
    { label: 'Tautan', count: media.links, icon: Link2 },
    { label: 'Voice Note', count: media.voiceNotes, icon: Mic },
    { label: 'Video', count: media.videos, icon: Video },
    { label: 'Dokumen', count: media.documents, icon: FileText },
  ];

  const topWords = content.wordCloud.slice(0, 16);
  const maxWordCount = Math.max(1, ...topWords.map((w) => w.count));

  return (
    <section aria-labelledby="content-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
          <h2 id="content-heading" className="font-mono-heading text-lg font-bold text-[#1E3A8A]">
            Konten, Gaya &amp; Sentimen
          </h2>
        </div>

        <div className="text-xs text-slate-500">
          {formatNumber(content.totalWords)} total kata · rata-rata {formatDecimal(content.avgWordsPerMessage)} kata/pesan
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        {/* Top Words */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
              <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                Kata Paling Sering Muncul
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              {formatNumber(content.questionCount)} pertanyaan
            </span>
          </div>

          {topWords.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">Belum ada data kata.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {topWords.map((item, idx) => {
                const intensity = item.count / maxWordCount;
                const isTop = idx < 3;
                return (
                  <span
                    key={item.word}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors duration-150 ${
                      isTop
                        ? 'bg-blue-50 border-blue-200 text-[#1E40AF]'
                        : intensity > 0.5
                        ? 'bg-slate-50 border-slate-200 text-[#1E3A8A]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="font-mono-heading font-semibold">{item.word}</span>
                    <span className="text-[11px] text-slate-400 font-mono-heading">
                      {formatNumber(item.count)}
                    </span>
                  </span>
                );
              })}
            </div>
          )}

          {style.commonPhrases.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Frasa Khas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {style.commonPhrases.slice(0, 6).map((phrase) => (
                  <span
                    key={phrase}
                    className="text-xs px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200"
                  >
                    &ldquo;{phrase}&rdquo;
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top Emojis & Media */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Smile className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                  Emoji Teratas
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                {formatDecimal(style.emojiPerMessage, 2)} emoji/pesan
              </span>
            </div>

            {content.topEmojis.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">Belum ada emoji tercatat.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {content.topEmojis.slice(0, 8).map((item) => (
                  <div
                    key={item.unicode + item.emoji}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                  >
                    <span className="text-xl leading-none" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono-heading text-xs font-bold text-[#1E3A8A]">
                        {formatNumber(item.count)}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">{item.unicode}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                Distribusi Media
              </h3>
              <span className="text-xs text-slate-500">
                Total {formatNumber(media.totalMedia)} item
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {mediaItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center"
                  >
                    <Icon className="w-4 h-4 text-[#1E40AF] mx-auto mb-1" aria-hidden="true" />
                    <p className="font-mono-heading text-xs font-bold text-[#1E3A8A]">
                      {formatNumber(item.count)}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Style & Sentiment */}
      <div className="grid md:grid-cols-12 gap-4">
        <div className="md:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
              Sentimen Percakapan
            </h3>
            <span className="text-xs text-slate-500">Berdasarkan analisis teks</span>
          </div>

          <div className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100">
            <div
              style={{ width: `${posPct}%` }}
              className="bg-emerald-500 h-full"
              title={`Positif: ${posPct}%`}
            />
            <div
              style={{ width: `${neuPct}%` }}
              className="bg-slate-400 h-full"
              title={`Netral: ${neuPct}%`}
            />
            <div
              style={{ width: `${negPct}%` }}
              className="bg-rose-500 h-full"
              title={`Negatif: ${negPct}%`}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <p className="text-emerald-700 font-medium">Positif</p>
              <p className="font-mono-heading text-base font-bold text-emerald-900">{posPct}%</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-600 font-medium">Netral</p>
              <p className="font-mono-heading text-base font-bold text-slate-800">{neuPct}%</p>
            </div>
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
              <p className="text-rose-700 font-medium">Negatif</p>
              <p className="font-mono-heading text-base font-bold text-rose-900">{negPct}%</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
            Gaya Penulisan
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Tanda Baca</p>
              <p className="font-mono-heading font-bold text-sm text-[#1E3A8A] mt-1">
                {PUNCTUATION_LABELS[style.punctuationStyle]}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Huruf Kapital</p>
              <p className="font-mono-heading font-bold text-sm text-[#1E3A8A] mt-1">
                {Math.round(style.capitalizationRatio * 100)}%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Panjang Pesan</p>
              <p className="font-mono-heading font-bold text-sm text-[#1E3A8A] mt-1">
                {formatDecimal(style.avgMessageLength, 0)} kar
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-slate-500">Nada Bahasa</p>
              <p className="font-mono-heading font-bold text-sm text-[#1E3A8A] mt-1">
                {style.usesFormalLanguage ? 'Formal' : 'Kasual'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
