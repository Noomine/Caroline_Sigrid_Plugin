import React from 'react';
import type { ObservationConcept } from "../../plugins/shared/contract";

type Props = { concepts: ObservationConcept[]; plugin: string; team: string };

const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;

// Exports every concept of the run.
// JSON follows the Lectura contract (handout §6): a list of { text, period? }.
export function serializeConcepts(
  concepts: ObservationConcept[],
  format: 'json' | 'csv'
): string {
  if (format === 'json') {
    return JSON.stringify(
      concepts.map((concept) =>
        concept.period
          ? { 
            type: concept.type,
            category: concept.category,
            text: concept.text, 
            period: { start: concept.period.start, end: concept.period.end },
           }
          : { 
            type: concept.type,
            category:concept.category,
            text: concept.text }
      ),
      null,
      2
    );
  }

  return [
    'type,category,text,start,end',
    ...concepts.map((concept) =>
      [
        escapeCsv(concept.type),
        escapeCsv(concept.category),
        escapeCsv(concept.text),
        escapeCsv(concept.period?.start ?? ''),
        escapeCsv(concept.period?.end ?? ''),
      ].join(',')
    ),
  ].join('\n');
}

const DownloadButtons: React.FC<Props> = ({ concepts, plugin, team }) => {
  const empty = concepts.length === 0;

  const exportAs = (format: 'json' | 'csv') => {
    if (empty) return;

    const body = serializeConcepts(concepts, format);

    const url = URL.createObjectURL(
      // the BOM (﻿) tells Excel the CSV is UTF-8, so é and ë display correctly
      new Blob([format === 'csv' ? '﻿' + body : body], {
        type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8;',
      })
    );

    const a = document.createElement('a');
    a.href = url;
    const safeName = `${plugin}_${team}`
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-|-$/g, '');
    a.download = `${safeName}_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        disabled={empty}
        onClick={() => exportAs('json')}
      >
        Export JSON
      </button>
      <button
        type="button"
        className="px-6 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-sm shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        disabled={empty}
        onClick={() => exportAs('csv')}
      >
        Export CSV
      </button>
    </div>
  );
};

export default DownloadButtons;