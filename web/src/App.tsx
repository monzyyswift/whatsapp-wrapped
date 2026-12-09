import { useState } from 'react';
import { useWrappedLoader } from './hooks/useWrappedLoader';
import { ImportScreen } from './components/ImportScreen';
import { WrappedExperience } from './components/WrappedExperience';
import { ReceiptView } from './components/ReceiptView';
import { Dashboard } from './components/Dashboard';

export function App() {
  const {
    data,
    sourceLabel,
    isLoading,
    error,
    parseWarnings,
    loadFiles,
    loadDemo,
    reset,
    exportJson,
  } = useWrappedLoader();

  const [view, setView] = useState<'story' | 'receipt' | 'dashboard'>('story');

  if (!data) {
    return (
      <ImportScreen
        isLoading={isLoading}
        error={error}
        onLoadFiles={loadFiles}
        onLoadDemo={() => {
          loadDemo();
          setView('story');
        }}
      />
    );
  }

  if (view === 'receipt') {
    return (
      <ReceiptView
        data={data}
        sourceLabel={sourceLabel}
        onBackToStory={() => setView('story')}
        onExportJson={exportJson}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <Dashboard
        data={data}
        sourceLabel={sourceLabel}
        parseWarnings={parseWarnings}
        onExportJson={exportJson}
        onBackToStory={() => setView('story')}
        onReset={() => {
          reset();
          setView('story');
        }}
      />
    );
  }

  return (
    <WrappedExperience
      data={data}
      onOpenReceipt={() => setView('receipt')}
      onOpenDashboard={() => setView('dashboard')}
      onReset={() => {
        reset();
        setView('story');
      }}
    />
  );
}

export default App;
