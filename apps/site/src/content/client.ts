import config from '@payload-config';
import { getPayload } from 'payload';

/** Payload's Local API. It skips access control, so every query must filter to published content. */
export const payloadClient = () => getPayload({ config });
