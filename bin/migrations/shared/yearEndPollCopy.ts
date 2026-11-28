export const LINK_FIELDS = ['song', 'record', 'artist', 'concert'] as const;
export type LinkField = (typeof LINK_FIELDS)[number];

export interface SourceNominee {
  field: LinkField | null;
  id: number | null;
  label: string;
}

export type TargetNominee = { customLabel: string } | Partial<Record<LinkField, number>>;

/**
 * Keeps a linked nominee only when the target row with the same id has the
 * same name, so a nominee never silently points at a different song. Anything
 * else is copied as a text nominee with the source's label; `unlinked` flags
 * a link that was dropped.
 */
export function toTargetNominee(
  nominee: SourceNominee,
  targetNames: Map<string, string>,
): { row: TargetNominee; unlinked: boolean } {
  if (!nominee.field || nominee.id == null) {
    return { row: { customLabel: nominee.label }, unlinked: false };
  }
  if (targetNames.get(`${nominee.field}:${nominee.id}`) === nominee.label) {
    return { row: { [nominee.field]: nominee.id }, unlinked: false };
  }
  return { row: { customLabel: nominee.label }, unlinked: true };
}
