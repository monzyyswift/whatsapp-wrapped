import { useState, useCallback } from 'react';
import type { WrappedData } from '@whatsapp-wrapped/shared';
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

  const loadFile = useCallback(async (file: File, options: LoaderOptions) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const text = await file.text();

      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text) as WrappedData;
        if (!parsed?.meta || !parsed?.volume || !parsed?.people) {
          throw new Error('File JSON tidak sesuai skema WhatsApp Wrapped.');
        }
        setState({
          data: parsed,
          sourceLabel: file.name,
          isLoading: false,
          error: null,
          parseWarnings: 0,
        });
        return;
      }

      const result = parseExport(text, {
        locale: options.locale,
        filterYear: options.filterYear,
      });

      if (result.messages.length === 0) {
        throw new Error(
          'Tidak ada pesan yang berhasil dibaca. Pastikan file adalah export chat WhatsApp (.txt) atau periksa filter tahun.'
        );
      }

      const analyzed = analyzeMessages(result.messages, result.userName);
      setState({
        data: analyzed,
        sourceLabel: file.name,
        isLoading: false,
        error: null,
        parseWarnings: result.errors.length,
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
    loadFile,
    loadDemo,
    reset,
    exportJson,
  };
}
