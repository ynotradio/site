type Media = { filename?: string | null } | number | string | null | undefined;

/** Empty when the relationship is missing, or Cloudinary isn't configured. */
export const cloudinaryUrl = (
  media: Media,
  transform: string,
  cloudName = process.env.CLOUDINARY_CLOUD_NAME,
): string => {
  const filename = typeof media === 'object' ? media?.filename : '';
  return filename && cloudName
    ? `https://res.cloudinary.com/${cloudName}/image/upload/${transform}/${filename}`
    : '';
};
