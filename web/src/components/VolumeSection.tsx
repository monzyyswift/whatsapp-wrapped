import { useState } from 'react';
import { BarChart3, Clock, Flame } from 'lucide-react';
import type { VolumeMetrics } from '@whatsapp-wrapped/shared';
import {
  DAY_NAMES_SHORT,
  DAY_NAMES_FULL,
  formatDateShort,
  formatHour,
  formatMonthLabel,
  formatNumber,
} from '../utils/format';

interface VolumeSectionProps {
  volume: VolumeMetrics;
}

export function VolumeSection({ volume }: VolumeSectionProps) {
  const monthEntries = Object.entries(volume.byMonth).sort(([a], [b]) => a.localeCompare(b));
  const maxMonthCount = Math.max(1, ...monthEntries.map(([, count]) => count));

  const [hoveredMonth, setHoveredMonth] = useState<{ key: string; count: number } | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{
    dayIdx: number;
    hour: number;
    count: number;
  } | null>(null);

  const flatHeatmap = volume.heatmap.flat();
  const maxHeat = Math.max(1, ...flatHeatmap);

  const getHeatColor = (count: number): string => {
    if (count === 0) return 'bg-slate-100';
    const ratio = count / maxHeat;
    if (ratio < 0.2) return 'bg-blue-100';
    if (ratio < 0.45) return 'bg-blue-300';
    if (ratio < 0.7) return 'bg-[#3B82F6]';
    if (ratio < 0.88) return 'bg-[#1E40AF]';
    return 'bg-[#F59E0B]';
  };

  return (
    <section aria-labelledby="volume-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
          <h2 id="volume-heading" className="font-mono-heading text-lg font-bold text-[#1E3A8A]">
            Volume & Ritme Aktivitas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {volume.peakDay.date && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-medium">
              <Flame className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              Hari Teramai: {formatDateShort(volume.peakDay.date)} ({formatNumber(volume.peakDay.count)})
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[#1E40AF] font-medium">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Jam Puncak: {formatHour(volume.peakHour.hour)} ({formatNumber(volume.peakHour.count)})
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        {/* Monthly Activity Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                Aktivitas Bulanan
              </h3>
              <p className="text-xs text-slate-500">Distribusi pesan sepanjang periode</p>
            </div>
            <div className="text-right min-h-[2rem]">
              {hoveredMonth ? (
                <span className="font-mono-heading text-xs font-semibold text-[#1E40AF] bg-blue-50 px-2 py-1 rounded">
                  {formatMonthLabel(hoveredMonth.key)}: {formatNumber(hoveredMonth.count)}
                </span>
              ) : (
                <span className="text-xs text-slate-400">Arahkan ke bar</span>
              )}
            </div>
          </div>

          {monthEntries.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">Belum ada data bulanan.</p>
          ) : (
            <div className="h-48 flex items-end gap-1.5 sm:gap-2 pt-4">
              {monthEntries.map(([monthKey, count]) => {
                const heightPct = Math.max(6, Math.round((count / maxMonthCount) * 100));
                const isPeak = count === maxMonthCount && count > 0;
                return (
                  <button
                    key={monthKey}
                    type="button"
                    onMouseEnter={() => setHoveredMonth({ key: monthKey, count })}
                    onFocus={() => setHoveredMonth({ key: monthKey, count })}
                    onMouseLeave={() => setHoveredMonth(null)}
                    aria-label={`${formatMonthLabel(monthKey)}: ${formatNumber(count)} pesan`}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          isPeak
                            ? 'bg-[#F59E0B] group-hover:bg-amber-600'
                            : 'bg-[#3B82F6] group-hover:bg-[#1E40AF]'
                        }`}
                      />
                    </div>
                    <span className="font-mono-heading text-[10px] text-slate-500 group-hover:text-[#1E3A8A]">
                      {formatMonthLabel(monthKey)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 7x24 Activity Heatmap */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                Heatmap Hari &amp; Jam
              </h3>
              <p className="text-xs text-slate-500">Pola waktu chat 24 jam (Minggu–Sabtu)</p>
            </div>
            <div className="text-right min-h-[2rem]">
              {hoveredCell ? (
                <span className="font-mono-heading text-xs font-semibold text-[#1E40AF] bg-blue-50 px-2 py-1 rounded">
                  {DAY_NAMES_FULL[hoveredCell.dayIdx]} {formatHour(hoveredCell.hour)}: {formatNumber(hoveredCell.count)} pesan
                </span>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span>Sepi</span>
                  <span className="w-3 h-3 rounded-sm bg-slate-100 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-blue-100 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-blue-300 inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-[#3B82F6] inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-[#1E40AF] inline-block" />
                  <span className="w-3 h-3 rounded-sm bg-[#F59E0B] inline-block" />
                  <span>Ramai</span>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[520px] space-y-1">
              <div className="grid grid-cols-[36px_repeat(24,minmax(0,1fr))] gap-1 text-[10px] font-mono-heading text-slate-400 mb-1">
                <span />
                {Array.from({ length: 24 }, (_, hour) => (
                  <span key={hour} className="text-center">
                    {hour % 3 === 0 ? hour : ''}
                  </span>
                ))}
              </div>

              {volume.heatmap.map((hours, dayIdx) => (
                <div
                  key={DAY_NAMES_SHORT[dayIdx]}
                  className="grid grid-cols-[36px_repeat(24,minmax(0,1fr))] gap-1 items-center"
                >
                  <span className="font-mono-heading text-[11px] font-medium text-slate-600">
                    {DAY_NAMES_SHORT[dayIdx]}
                  </span>
                  {hours.map((count, hour) => (
                    <button
                      key={hour}
                      type="button"
                      onMouseEnter={() => setHoveredCell({ dayIdx, hour, count })}
                      onFocus={() => setHoveredCell({ dayIdx, hour, count })}
                      onMouseLeave={() => setHoveredCell(null)}
                      aria-label={`${DAY_NAMES_FULL[dayIdx]} jam ${formatHour(hour)}: ${formatNumber(count)} pesan`}
                      className={`h-4 rounded-[3px] transition-transform duration-150 hover:ring-2 hover:ring-[#1E40AF] ${getHeatColor(count)}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
