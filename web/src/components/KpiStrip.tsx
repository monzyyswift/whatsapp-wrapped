import { MessageSquare, Calendar, Flame, Clock } from 'lucide-react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
import { formatDecimal, formatMinutes, formatNumber } from '../utils/format';

interface KpiStripProps {
  data: WrappedData;
}

export function KpiStrip({ data }: KpiStripProps) {
  const cards = [
    {
      label: 'Total Pesan',
      value: formatNumber(data.meta.totalMessages),
      sub: `${data.meta.participants.length} partisipan tercatat`,
      icon: MessageSquare,
      accent: 'bg-blue-50 text-[#1E40AF]',
    },
    {
      label: 'Hari Aktif',
      value: `${formatNumber(data.volume.totalDaysActive)} hari`,
      sub: `Rata-rata ${formatDecimal(data.volume.avgMessagesPerDay)} pesan/hari`,
      icon: Calendar,
      accent: 'bg-sky-50 text-[#0284C7]',
    },
    {
      label: 'Streak Terpanjang',
      value: `${data.dynamics.streak.longest} hari`,
      sub: `Streak saat ini: ${data.dynamics.streak.current} hari`,
      icon: Flame,
      accent: 'bg-amber-50 text-[#D97706]',
    },
    {
      label: 'Rata-rata Balas',
      value: formatMinutes(data.dynamics.avgReplyTimeMinutes),
      sub: `Median ${formatMinutes(data.dynamics.medianReplyTimeMinutes)} · ${formatDecimal(data.dynamics.responseRate)}% dibalas`,
      icon: Clock,
      accent: 'bg-indigo-50 text-indigo-700',
    },
  ];

  return (
    <section aria-label="Ringkasan Metrik Utama" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.accent}`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <p className="font-mono-heading text-2xl font-bold text-[#1E3A8A] tracking-tight">
              {card.value}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">{card.sub}</p>
          </div>
        );
      })}
    </section>
  );
}
