import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import NewsletterSignup from './NewsletterSignup.astro';

/** The form comes from Mailjet, so it needs a network connection to show. */
const meta: Meta<typeof NewsletterSignup> = {
  title: 'Info/NewsletterSignup',
  component: NewsletterSignup,
};

export default meta;

export const Default: StoryObj<typeof NewsletterSignup> = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('iframe')).toHaveAttribute(
      'title',
      'Subscribe to Y-Mail',
    );
  },
};
