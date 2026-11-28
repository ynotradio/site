import { describe, expect, it } from 'vitest';
import { toTargetNominee } from './yearEndPollCopy';

describe('toTargetNominee', () => {
  const targetNames = new Map([['song:42', 'Wet Leg - Catch These Fists']]);

  it('keeps the link when the target row has the same name', () => {
    expect(toTargetNominee({ field: 'song', id: 42, label: 'Wet Leg - Catch These Fists' }, targetNames))
      .toEqual({ row: { song: 42 }, unlinked: false });
  });

  it('falls back to a text nominee when the target row has a different name', () => {
    expect(toTargetNominee({ field: 'song', id: 42, label: 'HAIM - Relationships' }, targetNames))
      .toEqual({ row: { customLabel: 'HAIM - Relationships' }, unlinked: true });
  });

  it('falls back to a text nominee when the target row is missing', () => {
    expect(toTargetNominee({ field: 'record', id: 7, label: 'Some Album' }, targetNames))
      .toEqual({ row: { customLabel: 'Some Album' }, unlinked: true });
  });

  it('copies text nominees as text', () => {
    expect(toTargetNominee({ field: null, id: null, label: 'Severance' }, targetNames))
      .toEqual({ row: { customLabel: 'Severance' }, unlinked: false });
  });
});
