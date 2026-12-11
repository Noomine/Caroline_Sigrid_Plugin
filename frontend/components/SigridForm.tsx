'use client';

import type { FormEvent } from 'react';

interface Props {
  sigridAccount: string;
  setSigridAccount: (value: string) => void;
  projectSystem: string;
  setProjectSystem: (value: string) => void;
  dataType: string;
  setDataType: (value: string) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
  errors: {
    sigridAccount: string;
    projectSystem: string;
    dataType: string;
    startDate: string;
  };
  handleSigridSubmit: (event: FormEvent<HTMLFormElement>) => void;
  loading: boolean;
}

// Data types that cover a period, so the form asks for a start and end date.
const USES_PERIOD = ['maintainability', 'all'];

export default function SigridForm({
  sigridAccount, setSigridAccount,
  projectSystem, setProjectSystem,
  dataType, setDataType,
  startDate, setStartDate,
  endDate, setEndDate,
  errors,
  handleSigridSubmit,
  loading,
}: Props) {
  return (
    <form
      onSubmit={handleSigridSubmit}
      id="sigrid-settings"
      className="mt-14 bg-white border border-indigo-300 rounded-xl p-8 shadow-md"
    >
      <h3 className="text-xl font-semibold text-indigo-800 mb-6">
        Sigrid Configuration
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Sigrid Account */}
        <div>
          <label htmlFor="sigrid-account" className="block text-sm font-medium text-slate-700 mb-1">
            Sigrid Account
          </label>
          <input
            id="sigrid-account"
            type="text"
            value={sigridAccount}
            onChange={(e) => setSigridAccount(e.target.value)}
            placeholder="ucll"
            aria-invalid={Boolean(errors.sigridAccount)}
            className={`w-full border rounded-lg px-3 py-2 text-sm shadow-sm transition-all
              ${errors.sigridAccount ? "border-red-500" : "border-slate-300"}
            `}
          />
          {errors.sigridAccount && (
            <p className="text-red-600 text-xs mt-1">{errors.sigridAccount}</p>
          )}
        </div>

        {/* Project/System */}
        <div>
          <label htmlFor="sigrid-project-system" className="block text-sm font-medium text-slate-700 mb-1">
            Project / System
          </label>
          <input
            id="sigrid-project-system"
            type="text"
            value={projectSystem}
            onChange={(e) => setProjectSystem(e.target.value)}
            placeholder="team-04-frontend"
            aria-invalid={Boolean(errors.projectSystem)}
            className={`w-full border rounded-lg px-3 py-2 text-sm shadow-sm transition-all
              ${errors.projectSystem ? "border-red-500" : "border-slate-300"}
            `}
          />
          {errors.projectSystem && (
            <p className="text-red-600 text-xs mt-1">{errors.projectSystem}</p>
          )}
        </div>

        {/* Type of Data */}
        <div className="md:col-span-2">
          <label htmlFor="sigrid-data-type" className="block text-sm font-medium text-slate-700 mb-1">
            Type of Data
          </label>

          <select
            id="sigrid-data-type"
            value={dataType}
            onChange={(e) => setDataType(e.target.value)}
            aria-invalid={Boolean(errors.dataType)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white shadow-sm"
          >
            <option value="">-- Select Data Type --</option>
            <option value="maintainability">Maintainability / Delta quality</option>
            <option value="security">Security</option>
            <option value="architecture">Architecture</option>
            <option value="all">All</option>
          </select>
          {errors.dataType && (
            <p className="text-red-600 text-xs mt-1">{errors.dataType}</p>
          )}
        </div>

        {USES_PERIOD.includes(dataType) && (
          <>
            <div>
              <label htmlFor="sigrid-start-date" className="block text-sm font-medium text-slate-700 mb-1">
                Start Date (optional, default: 30 days before the end date)
              </label>
              <input
                id="sigrid-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                className={`w-full border rounded-lg px-3 py-2 text-sm shadow-sm ${
                  errors.startDate ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.startDate && (
                <p className="text-red-600 text-xs mt-1">{errors.startDate}</p>
              )}
            </div>
            <div>
              <label htmlFor="sigrid-end-date" className="block text-sm font-medium text-slate-700 mb-1">
                End Date (optional, default: today)
              </label>
              <input
                id="sigrid-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm shadow-sm"
              />
            </div>
          </>
        )}

      </div>

      {/* Submit Button */}
      <div className="mt-8 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm shadow-sm hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Running...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}