'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import IntegrationSourceBox from '../components/IntegrationSourceBox';
import NoPluginSelectedBox from '../components/NoPluginSelectedBox';
import SigridForm from '../components/SigridForm';
import DownloadButtons from '../components/DownloadButtons';
import type { ObservationConcept } from '../../plugins/shared/contract';

type FormErrors = {
  sigridAccount: string;
  projectSystem: string;
  dataType: string;
  startDate: string;
};

// Result of a successful plugin run (handout §7: AdapterResult with ok: true)
type RunResult = {
  concepts: ObservationConcept[];
  warnings: string[];
};

const USES_PERIOD = ['maintainability', 'all'];

export default function LandingPage() {
  const [selectedPluginId, setSelectedPluginId] = useState<string | null>(null);

  const [sigridAccount, setSigridAccount] = useState('ucll');
  const [projectSystem, setProjectSystem] = useState('team-04-frontend');
  const [dataType, setDataType] = useState('maintainability');

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [reportError, setReportError] = useState('');
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({
    sigridAccount: '',
    projectSystem: '',
    dataType: '',
    startDate: '',
  });

  useEffect(() => {
    if (selectedPluginId === 'sigrid') {
      document.getElementById('sigrid-settings')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    } else {
      setRunResult(null);
    }
  }, [selectedPluginId]);

  useEffect(() => {
    if (runResult) {
      document.getElementById('sigrid-results')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [runResult]);

  function validateSigridForm(): FormErrors {
    const validationErrors = {
      sigridAccount: sigridAccount.trim() ? '' : 'Sigrid account is required',
      projectSystem: projectSystem.trim() ? '' : 'Project/System is required',
      dataType: dataType.trim() ? '' : 'Data type is required',
      startDate: '',
    };

    if (USES_PERIOD.includes(dataType) && startDate && endDate && endDate < startDate) {
      validationErrors.startDate = 'Start date must be before the end date';
    }

    return validationErrors;
  }

  const handleConfigurationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateSigridForm();
    setErrors(validationErrors);

    if (Object.values(validationErrors).some(Boolean)) return;

    setLoading(true);
    setReportError('');
    setRunResult(null);

    const usesPeriod = USES_PERIOD.includes(dataType);

    try {
      // Runs the Sigrid plugin against the real Sigrid API (app/api/run/route.ts)
      const response = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            enabled: true,
            keys: {},
            host: 'https://sigrid-says.com',
            customer: sigridAccount.trim(),
            system: projectSystem.trim(),
            dataType,
            ...(usesPeriod && startDate ? { startDate } : {}),
            ...(usesPeriod && endDate ? { endDate } : {}),
          },
        }),
      });
      const result = await response.json();

      if (!result.ok) {
        setReportError(`Run failed: ${result.failure}`);
      } else {
        setRunResult({ concepts: result.concepts, warnings: result.warnings });
      }
    } catch {
      setReportError('Run failed: unreachable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              L
            </div>
            <span className="font-semibold text-lg text-slate-900 tracking-tight">
              Lectura Plugin Bridge
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <IntegrationSourceBox
          selectedPluginId={selectedPluginId}
          setSelectedPluginId={setSelectedPluginId}
        />

        {!selectedPluginId && <NoPluginSelectedBox />}

        {selectedPluginId === 'sigrid' && (
          <SigridForm
            sigridAccount={sigridAccount}
            setSigridAccount={setSigridAccount}
            projectSystem={projectSystem}
            setProjectSystem={setProjectSystem}
            dataType={dataType}
            setDataType={setDataType}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            errors={errors}
            handleSigridSubmit={handleConfigurationSubmit}
            loading={loading}
          />
        )}

        {reportError && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {reportError}
          </p>
        )}

        {runResult && selectedPluginId === 'sigrid' && (
          <div id="sigrid-results" className="mt-6 space-y-4">
            <p className="text-sm text-slate-600">
              {runResult.concepts.length} concept(s) for {sigridAccount}/{projectSystem}
            </p>

            {runResult.warnings.length > 0 && (
              <p className="text-sm text-amber-700">
                Warnings: {runResult.warnings.join(', ')} (part of the data could not be read)
              </p>
            )}

            {runResult.concepts.length === 0 && (
              <p className="text-sm text-slate-600">No concepts for this period.</p>
            )}

            {runResult.concepts.map((concept, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-white p-4 prose prose-sm max-w-none overflow-x-auto"
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{concept.text}</ReactMarkdown>
                {concept.period && (
                  <p className="mt-2 text-xs text-slate-500">
                    {concept.period.start.slice(0, 10)} – {concept.period.end.slice(0, 10)}
                  </p>
                )}
              </div>
            ))}

            <div className="flex justify-end pt-2">
              <DownloadButtons
                concepts={runResult.concepts}
                plugin="sigrid"
                team={projectSystem}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 mt-auto">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-slate-400">
          Lectura 2026
        </div>
      </footer>
    </div>
  );
}