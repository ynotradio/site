import { APIError } from 'payload';
import type { CollectionBeforeChangeHook } from 'payload';
import { normalizeArtistName as normalize } from './artistDedup';

/**
 * Blocks a new song whose "Artist - Title" matches one already in Songs, the
 * way preventDuplicateArtistName does for artists. Two entries for one song
 * split its Top 11 votes and poll links, and each needs a merge to undo.
 *
 * Runs after the display name is generated. Case and spacing are ignored and
 * nothing else, so "Beck - Run Away (Live)" is still a different song.
 */
export const preventDuplicateSong: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
  originalDoc,
}) => {
  const name = typeof data?.displayName === 'string' ? data.displayName : '';
  const normalized = normalize(name);
  // The generator falls back to "Song #New" when there is no title to name it by.
  if (!normalized || /^song #/.test(normalized)) return data;

  // Saving other fields of an existing song must not trip over an old duplicate.
  if (operation === 'update' && originalDoc) {
    if (normalize(String((originalDoc as { displayName?: unknown }).displayName ?? '')) === normalized) {
      return data;
    }
  }

  const { docs } = await req.payload.find({
    collection: 'songs',
    where: { displayName: { like: name } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
    req,
  });
  const originalId = (originalDoc as { id?: unknown } | undefined)?.id;
  const clash = docs.find((doc) => (
    (originalId == null || doc.id !== originalId)
    && normalize(String((doc as { displayName?: unknown }).displayName ?? '')) === normalized
  ));

  if (clash) {
    throw new APIError(
      `"${(clash as { displayName?: unknown }).displayName}" is already in Songs. `
        + 'Select the existing song instead of creating a duplicate.',
      400,
      undefined,
      true,
    );
  }
  return data;
};
