import { useWrappedLoader } from './hooks/useWrappedLoader';
import { ImportScreen } from './components/ImportScreen';
import { Dashboard } from './components/Dashboard';

export function App() {
  const {
    data,
    sourceLabel,
    isLoading,
    error,
    parseWarnings,
    loadFile,
    loadDemo,
    reset,
    exportJson,
  } = useWrappedLoader();

  if (!data) {
    return (
      <ImportScreen
        isLoading={isLoading}
        error={error}
        onLoadFile={loadFile}
        onLoadDemo={loadDemo}
      />
    );
  }

  return (
    <Dashboard
      data={data}
      sourceLabel={sourceLabel}
      parseWarnings={parseWarnings}
      onExportJson={exportJson}
      onReset={reset}
    />
  );
}

export default App;
