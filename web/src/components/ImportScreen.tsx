import { useRef, useState, type DragEvent } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  ShieldCheck,
  Smartphone,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { LoaderOptions } from '../hooks/useWrappedLoader';

interface ImportScreenProps {
  isLoading: boolean;
  error: string | null;
  onLoadFile: (file: File, options: LoaderOptions) => Promise<void>;
  onLoadDemo: () => void;
}

export function ImportScreen({
  isLoading,
  error,
  onLoadFile,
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
    const file = files?.[0];
    if (!file) return;
    void onLoadFile(file, getOptions());
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E3A8A] flex flex-col">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1E40AF] text-white flex items-center justify-center shadow-sm">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-mono-heading font-bold text-lg tracking-tight text-[#1E3A8A]">
                WhatsApp Wrapped
              </span>
              <p className="text-xs text-slate-500">Local Chat Analytics Dashboard</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>100% Diproses Lokal</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="font-mono-heading text-xs uppercase tracking-widest font-semibold text-[#1E40AF]">
                Analisis Chat Pribadi
              </p>
              <h1 className="font-mono-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#1E3A8A] leading-tight">
                Ubah Export Chat WhatsApp Jadi Dashboard Statistik.
              </h1>
              <p className="text-slate-600 text-base leading-relaxed max-w-xl">
                Unggah file <code className="font-mono-heading text-sm bg-slate-100 px-1.5 py-0.5 rounded text-[#1E40AF]">.txt</code> hasil export WhatsApp atau <code className="font-mono-heading text-sm bg-slate-100 px-1.5 py-0.5 rounded text-[#1E40AF]">wrapped-data.json</code> dari CLI. Semua data dianalisis langsung di browser tanpa dikirim ke server mana pun.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200 bg-white shadow-sm ${
                isDragging
                  ? 'border-[#1E40AF] bg-blue-50/50'
                  : 'border-slate-300 hover:border-[#3B82F6]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.json"
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
                aria-label="Pilih file export WhatsApp .txt atau .json"
              />

              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1E40AF] flex items-center justify-center mx-auto mb-4">
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-6 h-6" aria-hidden="true" />
                )}
              </div>

              <h2 className="font-mono-heading font-semibold text-base text-[#1E3A8A] mb-1">
                {isLoading ? 'Menganalisis pesan...' : 'Seret & lepas file chat di sini'}
              </h2>
              <p className="text-sm text-slate-500 mb-5">
                Mendukung format <span className="font-medium text-slate-700">.txt</span> (export WhatsApp) atau <span className="font-medium text-slate-700">.json</span> (hasil parser CLI)
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-amber-500 text-white font-semibold text-sm transition-colors duration-200 shadow-sm disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Pilih File</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={onLoadDemo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 border-[#1E40AF] text-[#1E40AF] hover:bg-blue-50 font-semibold text-sm transition-colors duration-200 disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Data Demo</span>
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Gagal membaca file</p>
                  <p className="text-red-700 mt-0.5">{error}</p>
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
              <p className="font-mono-heading text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Opsi Parsing (.txt)
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="locale-select"
                    className="block text-sm font-medium text-[#1E3A8A] mb-1.5"
                  >
                    Format Bahasa / Tanggal
                  </label>
                  <select
                    id="locale-select"
                    value={locale}
                    onChange={(e) => setLocale(e.target.value as 'auto' | 'id' | 'en')}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#1E3A8A] focus:border-[#1E40AF] focus:outline-none"
                  >
                    <option value="auto">Deteksi Otomatis (Auto)</option>
                    <option value="id">Indonesia (DD/MM/YYYY)</option>
                    <option value="en">English (MM/DD/YY)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="year-filter"
                    className="block text-sm font-medium text-[#1E3A8A] mb-1.5"
                  >
                    Filter Tahun (Opsional)
                  </label>
                  <input
                    id="year-filter"
                    type="number"
                    min={2009}
                    max={2035}
                    placeholder="Contoh: 2026 (kosongkan = semua)"
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-[#1E3A8A] placeholder:text-slate-400 focus:border-[#1E40AF] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-[#1E40AF]" aria-hidden="true" />
              <h2 className="font-mono-heading font-semibold text-base text-[#1E3A8A]">
                Cara Export Chat WhatsApp
              </h2>
            </div>

            <ol className="space-y-3.5 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-blue-50 text-[#1E40AF] font-semibold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Buka chat personal atau grup yang ingin dianalisis di WhatsApp.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-blue-50 text-[#1E40AF] font-semibold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Ketuk menu <strong>Lainnya &rarr; Export chat</strong> (Android) atau ketuk nama kontak/grup &rarr; <strong>Export Chat</strong> (iOS).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-blue-50 text-[#1E40AF] font-semibold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Pilih <strong>Tanpa Media (Without Media)</strong> agar ukuran file ringan dan proses parsing cepat.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono-heading w-6 h-6 rounded-full bg-blue-50 text-[#1E40AF] font-semibold text-xs flex items-center justify-center shrink-0">
                  4
                </span>
                <span>
                  Jika berbentuk <code className="font-mono-heading text-xs bg-slate-100 px-1 py-0.5 rounded">.zip</code>, ekstrak terlebih dahulu hingga mendapatkan file <code className="font-mono-heading text-xs bg-slate-100 px-1 py-0.5 rounded">.txt</code>.
                </span>
              </li>
            </ol>

            <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
              <p className="font-semibold text-slate-700">Alternatif CLI Parser:</p>
              <pre className="font-mono-heading bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto text-xs">
                npm run parse -- chat.txt wrapped-data.json
              </pre>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
