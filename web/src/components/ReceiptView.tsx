import { ArrowLeft, Download, Printer } from 'lucide-react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
import { computeChatCode, formatHour24 } from '../utils/chatCode';
import { formatDateShort, formatDecimal, formatMinutes, formatNumber } from '../utils/format';

interface ReceiptViewProps {
  data: WrappedData;
  sourceLabel: string | null;
  onBackToStory: () => void;
  onExportJson: () => void;
}

export function ReceiptView({
  data,
  sourceLabel,
  onBackToStory,
  onExportJson,
}: ReceiptViewProps) {
  const chatCode = computeChatCode(data);
  const topYapper = data.people.topPersonal[0];
  const topEmoji = data.content.topEmojis[0];
  const topWord = data.content.wordCloud[0];

  const rows: { label: string; value: string }[] = [
    { label: 'TOTAL PESAN', value: formatNumber(data.meta.totalMessages) },
    { label: 'TOTAL KATA', value: formatNumber(data.content.totalWords) },
    { label: 'HARI AKTIF', value: `${data.volume.totalDaysActive} HARI` },
    { label: 'STREAK TERPANJANG', value: `${data.dynamics.streak.longest} HARI` },
    { label: 'KODE CHAT', value: chatCode.letters.join('') },
    { label: 'ARKETIPE', value: chatCode.archetype.toUpperCase() },
    {
      label: 'PALING AKTIF',
      value: topYapper ? `${topYapper.name.toUpperCase()} (${Math.round(topYapper.percentage)}%)` : '-',
    },
    { label: 'JAM PUNCAK', value: formatHour24(data.volume.peakHour.hour) },
    { label: 'HARI TERAMAI', value: formatDateShort(data.volume.peakDay.date).toUpperCase() },
    { label: 'RATA-RATA BALAS', value: formatMinutes(data.dynamics.avgReplyTimeMinutes).toUpperCase() },
    { label: 'TINGKAT BALAS', value: `${formatDecimal(data.dynamics.responseRate)}%` },
    { label: 'EMOJI TERATAS', value: topEmoji ? `${topEmoji.emoji} ${formatNumber(topEmoji.count)}x` : '-' },
    { label: 'KATA TERATAS', value: topWord ? `"${topWord.word.toUpperCase()}" (${formatNumber(topWord.count)})` : '-' },
    { label: 'SENTIMEN POSITIF', value: `${data.sentiment.positive}%` },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-white py-6 px-4 flex flex-col items-center">
      <div className="w-full max-w-[440px] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToStory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Story</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Thermal Receipt Card */}
        <article className="bg-[#FAF8F2] text-slate-900 rounded-2xl p-6 sm:p-7 shadow-2xl font-mono-heading border border-slate-200">
          <div className="text-center space-y-1 pb-4 border-b-2 border-dashed border-slate-300">
            <p className="text-xs tracking-[0.25em] text-slate-500">STRUK REKAP CHAT RESMI</p>
            <h1 className="text-xl font-bold tracking-tight text-slate-950">
              WHATSAPP WRAPPED {data.meta.year}
            </h1>
            <p className="text-[11px] text-slate-500">
              {formatDateShort(data.meta.dateRange.start)} &ndash; {formatDateShort(data.meta.dateRange.end)}
            </p>
            {sourceLabel && (
              <p className="text-[10px] text-slate-400 truncate">{sourceLabel}</p>
            )}
          </div>

          <dl className="py-4 space-y-2.5 text-xs border-b-2 border-dashed border-slate-300">
            {rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-3">
                <dt className="text-slate-500 shrink-0">{row.label}</dt>
                <span className="flex-1 border-b border-dotted border-slate-300" aria-hidden="true" />
                <dd className="font-bold text-slate-900 text-right">{row.value}</dd>
              </div>
            ))}
          </dl>

          {/* Barcode aesthetic */}
          <div className="pt-5 text-center space-y-2">
            <div className="flex justify-center gap-[2px] h-10 items-end" aria-hidden="true">
              {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2].map(
                (w, idx) => (
                  <span
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="bg-slate-900 h-full inline-block"
                  />
                )
              )}
            </div>
            <p className="text-[11px] font-bold tracking-wider text-slate-800">
              creator by : revand bieberr
            </p>
            <p className="text-[10px] text-slate-400">
              TERIMA KASIH SUDAH MENGOBROL · 100% LOKAL
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
