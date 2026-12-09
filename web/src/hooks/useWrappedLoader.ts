import { useState, useCallback } from 'react';
import type { ParsedMessage, WrappedData } from '@whatsapp-wrapped/shared';
import { parseExport } from '@whatsapp-wrapped/parser/parse';
import { analyzeMessages } from '@whatsapp-wrapped/parser/analyze';
import { DEMO_WRAPPED_DATA } from '../data/demoData';

export interface LoaderOptions {
  locale: 'auto' | 'id' | 'en';
  filterYear?: number;
}

export interface WrappedLoaderState {
  data: WrappedData | null;
  sourceLabel: string | null;
  isLoading: boolean;
  error: string | null;
  parseWarnings: number;
}

export function useWrappedLoader() {
  const [state, setState] = useState<WrappedLoaderState>({
    data: null,
    sourceLabel: null,
    isLoading: false,
    error: null,
    parseWarnings: 0,
  });

  const loadFiles = useCallback(async (fileList: FileList | File[], options: LoaderOptions) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      // Single JSON file mode
      if (files.length === 1 && files[0].name.toLowerCase().endsWith('.json')) {
        const text = await files[0].text();
        const parsed = JSON.parse(text) as WrappedData;
        if (!parsed?.meta || !parsed?.volume || !parsed?.people) {
          throw new Error('File JSON tidak sesuai skema WhatsApp Wrapped.');
        }
        setState({
          data: parsed,
          sourceLabel: files[0].name,
          isLoading: false,
          error: null,
          parseWarnings: 0,
        });
        return;
      }

      // One or multiple .txt WhatsApp export files
      const allMessages: ParsedMessage[] = [];
      let totalWarnings = 0;
      let detectedUserName: string | undefined;

      for (const file of files) {
        const text = await file.text();
        const result = parseExport(text, {
          locale: options.locale,
          filterYear: options.filterYear,
        });
        allMessages.push(...result.messages);
        totalWarnings += result.errors.length;
        if (!detectedUserName && result.userName) {
          detectedUserName = result.userName;
        }
      }

      if (allMessages.length === 0) {
        throw new Error(
          'Tidak ada pesan yang berhasil dibaca. Pastikan file adalah export chat WhatsApp (.txt) atau periksa filter tahun.'
        );
      }

      allMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      const analyzed = analyzeMessages(allMessages, detectedUserName);

      const label =
        files.length === 1
          ? files[0].name
          : `${files.length} file chat digabung`;

      setState({
        data: analyzed,
        sourceLabel: label,
        isLoading: false,
        error: null,
        parseWarnings: totalWarnings,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Gagal memproses file.',
      }));
    }
  }, []);

  const loadDemo = useCallback(() => {
    setState({
      data: DEMO_WRAPPED_DATA,
      sourceLabel: 'Data Demo (2026)',
      isLoading: false,
      error: null,
      parseWarnings: 0,
    });
  }, []);

  const reset = useCallback(() => {
    setState({
      data: null,
      sourceLabel: null,
      isLoading: false,
      error: null,
      parseWarnings: 0,
    });
  }, []);

  const exportJson = useCallback(() => {
    if (!state.data) return;
    const blob = new Blob([JSON.stringify(state.data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-wrapped-${state.data.meta.year}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state.data]);

  return {
    ...state,
    loadFiles,
    loadDemo,
    reset,
    exportJson,
  };
}
