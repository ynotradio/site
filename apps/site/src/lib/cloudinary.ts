type Media = { filename?: string | null } | number | string | null | undefined;

/**
 * Empty when the relationship is missing, or Cloudinary isn't configured.
 * Without a transform the upload is served as is, which keeps animated GIFs moving.
 */
export const cloudinaryUrl = (
  media: Media,
  transform = '',
  cloudName = process.env.CLOUDINARY_CLOUD_NAME,
): string => {
  const filename = typeof media === 'object' ? media?.filename : '';
  if (!filename || !cloudName) return '';
  const path = [transform, filename].filter(Boolean).join('/');
  return `https://res.cloudinary.com/${cloudName}/image/upload/${path}`;
};
