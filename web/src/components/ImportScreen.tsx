import { useRef, useState, type DragEvent } from 'react';
import {
  Upload,
  Sparkles,
  ShieldCheck,
  MessageSquare,
  AlertCircle,
  Loader2,
  Files,
  ChevronRight,
} from 'lucide-react';
import type { LoaderOptions } from '../hooks/useWrappedLoader';

interface ImportScreenProps {
  isLoading: boolean;
  error: string | null;
  onLoadFiles: (files: FileList | File[], options: LoaderOptions) => Promise<void>;
  onLoadDemo: () => void;
}

export function ImportScreen({
  isLoading,
  error,
  onLoadFiles,
  onLoadDemo,
}: ImportScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [locale, setLocale] = useState<'auto' | 'id' | 'en'>('auto');
  const [yearInput, setYearInput] = useState<string>('');

  const getOptions = (): LoaderOptions => {
    const parsedYear = parseInt(yearInput.trim(), 10);
    return {
      locale,
      filterYear: Number.isFinite(parsedYear) && parsedYear > 2000 ? parsedYear : undefined,
    };
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    void onLoadFiles(files, getOptions());
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white relative overflow-hidden flex flex-col">
      {/* Ambient gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[520px] rounded-full bg-gradient-to-tr from-[#1E40AF]/35 via-[#10B981]/20 to-[#3B82F6]/30 blur-3xl"
      />

      <header className="relative z-10 border-b border-white/10 bg-[#070B14]/70 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-blue-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <MessageSquare className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <span className="font-mono-heading font-bold text-base sm:text-lg tracking-tight text-white">
                WHATSAPP WRAPPED
              </span>
              <p className="text-[11px] text-slate-400">2026 Personal Chat Recap</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>100% Lokal di Browser</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col justify-center">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 font-mono-heading text-[11px] uppercase tracking-[0.2em] font-semibold text-emerald-300 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                Wrapped Story &amp; Receipt
              </span>
              <h1 className="font-mono-heading text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                Cerita Chat Kamu, Dirangkum Jadi{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-300 to-amber-300">
                  Wrapped
                </span>
                .
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                Seret satu atau beberapa file <code className="font-mono-heading text-emerald-300 bg-white/10 px-1.5 py-0.5 rounded">.txt</code> export WhatsApp sekaligus. Temukan Chat Code 4-hurufmu, Top Yapper, Peak Chaos Hour, dan Receipt siap simpan.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed p-7 sm:p-9 text-center transition-all duration-200 backdrop-blur-md ${
                isDragging
                  ? 'border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
                  : 'border-white/20 bg-white/[0.04] hover:border-white/35 hover:bg-white/[0.06]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.json"
                multiple
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
                aria-label="Pilih satu atau beberapa file export WhatsApp .txt atau .json"
              />

              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-blue-500/20 border border-white/15 text-emerald-300 flex items-center justify-center mx-auto mb-4">
                {isLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
                ) : (
                  <Files className="w-7 h-7" aria-hidden="true" />
                )}
              </div>

              <h2 className="font-mono-heading font-semibold text-base sm:text-lg text-white mb-1">
                {isLoading ? 'Meracik WhatsApp Wrapped...' : 'Drop file chat.txt di sini'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mb-6">
                Bisa pilih <strong className="text-slate-200">banyak file .txt sekaligus</strong> untuk digabung, atau 1 file <code className="text-slate-200">.json</code>.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm transition-colors duration-200 shadow-lg shadow-lime-400/20 disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Pilih File Chat</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={onLoadDemo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm transition-colors duration-200 disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>Lihat Demo Wrapped</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Gagal membaca file</p>
                  <p className="text-rose-200/80 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="locale-select"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Format Tanggal / Bahasa
                </label>
                <select
                  id="locale-select"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as 'auto' | 'id' | 'en')}
                  className="w-full px-3 py-2 rounded-lg border border-white/15 bg-[#0F172A] text-sm text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="auto">Deteksi Otomatis (Rekomendasi)</option>
                  <option value="id">Indonesia (DD/MM/YYYY)</option>
                  <option value="en">English (MM/DD/YY)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="year-filter"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Filter Tahun (Opsional)
                </label>
                <input
                  id="year-filter"
                  type="number"
                  min={2009}
                  max={2035}
                  placeholder="Semua tahun (mis. 2026)"
                  value={yearInput}
                  onChange={(e) => setYearInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/15 bg-[#0F172A] text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Preview Card / Guide */}
          <aside className="lg:col-span-5 rounded-3xl border border-white/15 bg-gradient-to-br from-[#10385A]/80 via-[#0F2A4A]/80 to-[#0B3B3E]/80 p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-mono-heading text-[11px] uppercase tracking-widest px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200">
                Cara Export Chat
              </span>
              <span className="font-mono-heading text-[11px] text-lime-300 font-semibold">
                PRIVACY FIRST
              </span>
            </div>

            <ol className="space-y-3.5 text-sm text-slate-200">
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Buka chat personal atau grup di WhatsApp HP kamu.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Pilih <strong className="text-white">Export Chat &rarr; Without Media (Tanpa Media)</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Ekstrak file <code className="text-emerald-300">.zip</code> hingga muncul <code className="text-emerald-300">chat.txt</code>, lalu drop ke sini.
                </span>
              </li>
            </ol>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span>5 Story Cards + Receipt</span>
              <span className="font-mono-heading text-lime-300 font-semibold">
                creator by : revand bieberr
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
