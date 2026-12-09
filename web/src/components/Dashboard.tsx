import { useState } from 'react';
import {
  LayoutDashboard,
  Presentation,
  Download,
  RotateCcw,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
import { formatDateShort } from '../utils/format';
import { KpiStrip } from './KpiStrip';
import { VolumeSection } from './VolumeSection';
import { PeopleSection } from './PeopleSection';
import { ContentSection } from './ContentSection';
import { MomentsSection } from './MomentsSection';
import { StoryView } from './StoryView';

interface DashboardProps {
  data: WrappedData;
  sourceLabel: string | null;
  parseWarnings: number;
  onExportJson: () => void;
  onReset: () => void;
}

type SectionFilter = 'all' | 'volume' | 'people' | 'content' | 'moments';

export function Dashboard({
  data,
  sourceLabel,
  parseWarnings,
  onExportJson,
  onReset,
}: DashboardProps) {
  const [mode, setMode] = useState<'dashboard' | 'story'>('dashboard');
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  const filterTabs: { id: SectionFilter; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'volume', label: 'Volume & Heatmap' },
    { id: 'people', label: 'Kontak & Balasan' },
    { id: 'content', label: 'Konten & Sentimen' },
    { id: 'moments', label: 'Momen' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E3A8A]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#1E40AF] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-mono-heading font-bold text-base sm:text-lg text-[#1E3A8A] truncate">
                  WhatsApp Wrapped {data.meta.year}
                </h1>
                {sourceLabel && (
                  <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 truncate max-w-[180px]">
                    {sourceLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate">
                {formatDateShort(data.meta.dateRange.start)} &ndash;{' '}
                {formatDateShort(data.meta.dateRange.end)}
                {data.meta.userName ? ` · User: ${data.meta.userName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('dashboard')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 ${
                  mode === 'dashboard'
                    ? 'bg-white text-[#1E40AF] shadow-sm'
                    : 'text-slate-600 hover:text-[#1E3A8A]'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('story')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 ${
                  mode === 'story'
                    ? 'bg-white text-[#1E40AF] shadow-sm'
                    : 'text-slate-600 hover:text-[#1E3A8A]'
                }`}
              >
                <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Story</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#1E3A8A] transition-colors duration-150"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export JSON</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1E40AF] hover:bg-blue-900 text-white text-xs font-semibold transition-colors duration-150"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ganti File</span>
            </button>
          </div>
        </div>
      </header>

      {parseWarnings > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span>
              {parseWarnings} baris tidak dikenali sebagai pesan standar (umumnya baris lanjutan atau pesan sistem) dan dilewati.
            </span>
          </div>
        </div>
      )}

      {mode === 'story' ? (
        <StoryView data={data} onExitStory={() => setMode('dashboard')} />
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
          <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Filter bagian dashboard">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSectionFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors duration-150 ${
                  sectionFilter === tab.id
                    ? 'bg-[#1E40AF] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#3B82F6] hover:text-[#1E3A8A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <KpiStrip data={data} />

          {(sectionFilter === 'all' || sectionFilter === 'volume') && (
            <VolumeSection volume={data.volume} />
          )}

          {(sectionFilter === 'all' || sectionFilter === 'people') && (
            <PeopleSection people={data.people} dynamics={data.dynamics} />
          )}

          {(sectionFilter === 'all' || sectionFilter === 'content') && (
            <ContentSection
              content={data.content}
              media={data.media}
              sentiment={data.sentiment}
              style={data.style}
            />
          )}

          {(sectionFilter === 'all' || sectionFilter === 'moments') && (
            <MomentsSection moments={data.moments} />
          )}
        </main>
      )}
    </div>
  );
}
