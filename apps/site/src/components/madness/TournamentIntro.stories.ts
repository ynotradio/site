import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import TournamentIntro from './TournamentIntro.astro';

const meta: Meta<typeof TournamentIntro> = {
  title: 'Madness/TournamentIntro',
  component: TournamentIntro,
  args: { year: '2026', bannerUrl: '', bracketPdfUrl: 'https://example.com/bracket.pdf' },
};

export default meta;
type Story = StoryObj<typeof TournamentIntro>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'here' })).toHaveAttribute(
      'href',
      'https://example.com/bracket.pdf',
    );
    const tweet = canvas.getByRole<HTMLAnchorElement>('link', { name: 'Tweet' });
    await expect(new URL(tweet.href).searchParams.get('via')).toBe('YNotRadio');
  },
};

export const WithoutBracketPdf: Story = {
  args: { bracketPdfUrl: '' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Listen all throughout the tournament');
  },
};

export const Mobile: Story = { globals: mobile };
