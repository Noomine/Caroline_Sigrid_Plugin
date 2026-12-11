import { describe, expect, it } from 'vitest';
import type { ObservationConcept } from '../../plugins/shared/contract';
import { serializeConcepts } from './DownloadButtons';

const concepts: ObservationConcept[] = [
  {
    text: 'Duplication improved, and the team said "well done".',
    period: {
      start: '2026-10-02T00:00:00.000Z',
      end: '2026-10-23T23:59:59.999Z',
    },
  },
  { text: 'Het team had 2 open beveiligingsbevindingen.' },
];

describe('serializeConcepts', () => {
  it('exports every concept as JSON in the Lectura format', () => {
    expect(JSON.parse(serializeConcepts(concepts, 'json'))).toEqual(concepts);
  });

  it('exports one CSV row per concept and escapes quotes', () => {
    expect(serializeConcepts(concepts, 'csv')).toBe(
      'text,start,end\n' +
        '"Duplication improved, and the team said ""well done""."' +
        ',"2026-10-02T00:00:00.000Z","2026-10-23T23:59:59.999Z"\n' +
        '"Het team had 2 open beveiligingsbevindingen.","",""'
    );
  });
});