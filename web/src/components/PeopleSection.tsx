import { useState } from 'react';
import { Users, Zap, CalendarCheck } from 'lucide-react';
import type { ContactStat, DynamicsMetrics, PeopleMetrics } from '@whatsapp-wrapped/shared';
import { formatDateShort, formatDecimal, formatHour, formatMinutes, formatNumber } from '../utils/format';

interface PeopleSectionProps {
  people: PeopleMetrics;
  dynamics: DynamicsMetrics;
}

export function PeopleSection({ people, dynamics }: PeopleSectionProps) {
  const [tab, setTab] = useState<'personal' | 'groups'>(
    people.topPersonal.length > 0 ? 'personal' : 'groups'
  );

  const activeList: ContactStat[] =
    tab === 'personal' ? people.topPersonal.slice(0, 6) : people.topGroups.slice(0, 6);
  const maxCount = Math.max(1, ...activeList.map((c) => c.count));
  const maxReplyHour = Math.max(1, ...dynamics.replyTimeByHour);

  return (
    <section aria-labelledby="people-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
          <h2 id="people-heading" className="font-mono-heading text-lg font-bold text-[#1E3A8A]">
            Kontak &amp; Dinamika Balasan
          </h2>
        </div>

        <div className="text-xs text-slate-500">
          {people.totalUniqueContacts} kontak personal · {people.totalGroups} grup
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        {/* Top Contacts / Groups */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
              Peringkat Interaksi Terbanyak
            </h3>

            <div className="inline-flex rounded-lg bg-slate-100 p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'personal'}
                onClick={() => setTab('personal')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors duration-150 ${
                  tab === 'personal'
                    ? 'bg-white text-[#1E40AF] shadow-sm'
                    : 'text-slate-600 hover:text-[#1E3A8A]'
                }`}
              >
                Personal ({people.topPersonal.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'groups'}
                onClick={() => setTab('groups')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors duration-150 ${
                  tab === 'groups'
                    ? 'bg-white text-[#1E40AF] shadow-sm'
                    : 'text-slate-600 hover:text-[#1E3A8A]'
                }`}
              >
                Grup ({people.topGroups.length})
              </button>
            </div>
          </div>

          {activeList.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Tidak ada data untuk kategori ini.
            </p>
          ) : (
            <ul className="space-y-3">
              {activeList.map((contact, idx) => {
                const barWidth = Math.max(4, Math.round((contact.count / maxCount) * 100));
                return (
                  <li key={contact.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`font-mono-heading w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center shrink-0 ${
                            idx === 0
                              ? 'bg-[#F59E0B] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-medium text-[#1E3A8A] truncate">
                          {contact.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-xs">
                        {contact.avgReplyTimeMin !== undefined && (
                          <span className="text-slate-500 hidden sm:inline">
                            ~{formatMinutes(contact.avgReplyTimeMin)}
                          </span>
                        )}
                        <span className="font-mono-heading font-semibold text-[#1E3A8A]">
                          {formatNumber(contact.count)}
                        </span>
                        <span className="font-mono-heading text-slate-500 w-12 text-right">
                          {formatDecimal(contact.percentage)}%
                        </span>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${barWidth}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          idx === 0 ? 'bg-[#F59E0B]' : 'bg-[#3B82F6]'
                        }`}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Highlights + Reply Time by Hour */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Balasan Tercepat
                </p>
                {people.fastestReply ? (
                  <>
                    <p className="font-mono-heading text-base font-bold text-[#1E3A8A] truncate mt-0.5">
                      {people.fastestReply.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Rata-rata {formatMinutes(people.fastestReply.avgReplyTimeMin ?? 0)}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-slate-500 mt-0.5">Data belum tersedia</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1E40AF] flex items-center justify-center shrink-0">
                <CalendarCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Hari Paling Intens
                </p>
                {people.mostActiveDay ? (
                  <>
                    <p className="font-mono-heading text-base font-bold text-[#1E3A8A] truncate mt-0.5">
                      {people.mostActiveDay.contact}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatNumber(people.mostActiveDay.count)} pesan pada{' '}
                      {formatDateShort(people.mostActiveDay.date)}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-slate-500 mt-0.5">Data belum tersedia</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-mono-heading text-sm font-semibold text-[#1E3A8A]">
                  Waktu Balas per Jam
                </h3>
                <p className="text-xs text-slate-500">Rata-rata menit balas (00–23)</p>
              </div>
              <span className="font-mono-heading text-xs font-semibold text-[#1E40AF]">
                {formatDecimal(dynamics.responseRate)}% dibalas
              </span>
            </div>

            <div className="h-24 flex items-end gap-1 pt-2">
              {dynamics.replyTimeByHour.map((mins, hour) => {
                const heightPct = mins > 0 ? Math.max(8, Math.round((mins / maxReplyHour) * 100)) : 4;
                return (
                  <div
                    key={hour}
                    title={`${formatHour(hour)}: ${formatMinutes(mins)}`}
                    className="flex-1 h-full flex items-end"
                  >
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-t-sm bg-indigo-400 hover:bg-[#1E40AF] transition-colors duration-150"
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] font-mono-heading text-slate-400 mt-1.5">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>23:00</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
