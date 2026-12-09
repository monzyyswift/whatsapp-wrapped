import { Flag, Award } from 'lucide-react';
import type { MomentsMetrics } from '@whatsapp-wrapped/shared';
import { formatDateTime, formatNumber } from '../utils/format';

interface MomentsSectionProps {
  moments: MomentsMetrics;
}

export function MomentsSection({ moments }: MomentsSectionProps) {
  const milestones =
    moments.milestones.length > 0
      ? moments.milestones
      : [
          moments.firstMessage && {
            messageNumber: 1,
            message: moments.firstMessage,
            label: 'Pesan Pertama',
          },
          moments.message1000 && {
            messageNumber: 1000,
            message: moments.message1000,
            label: 'Pesan ke-1.000',
          },
          moments.message5000 && {
            messageNumber: 5000,
            message: moments.message5000,
            label: 'Pesan ke-5.000',
          },
          moments.message10000 && {
            messageNumber: 10000,
            message: moments.message10000,
            label: 'Pesan ke-10.000',
          },
        ].filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <section aria-labelledby="moments-heading" className="space-y-4">
      <div className="flex items-center gap-2.5">
        <Flag className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
        <h2 id="moments-heading" className="font-mono-heading text-lg font-bold text-[#1E3A8A]">
          Momen &amp; Milestone
        </h2>
      </div>

      {milestones.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">
          Belum ada milestone pesan yang tercatat.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestones.map((item) => (
            <article
              key={item.messageNumber}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-heading text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-[#1E40AF]">
                    #{formatNumber(item.messageNumber)}
                  </span>
                  <Award className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                </div>
                <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                  {item.label}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatDateTime(item.message.timestamp)}
                </p>
              </div>

              <blockquote className="text-sm text-slate-700 bg-slate-50 border-l-2 border-[#3B82F6] pl-3 py-2 rounded-r-md line-clamp-3">
                {item.message.content || '(Media / pesan sistem)'}
              </blockquote>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
