import { expect, within } from 'storybook/test';
import { clickUntil, mobile, type Meta, type StoryObj } from '../../lib/story';
import HtmlWithPlayers from './HtmlWithPlayers.astro';

const player = (show: string, height: number) =>
  `<iframe width="100%" height="${height}" src="https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&feed=%2Fynotradio%2F${show}%2F" frameborder="0" ></iframe>`;

const meta: Meta<typeof HtmlWithPlayers> = {
  title: 'Shell/HtmlWithPlayers',
  component: HtmlWithPlayers,
  args: {
    html: `<p>This week:</p>${player('passport-approved-12426', 120)}<p>Last week:</p>${player('passport-approved-11726', 60)}`,
  },
};

export default meta;
type Story = StoryObj<typeof HtmlWithPlayers>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('iframe')).toBeNull();
    const link = canvas.getAllByRole('link')[0];
    await expect(link).toHaveTextContent(/passport approved/i);
    await expect(link).toHaveAttribute(
      'href',
      'https://www.mixcloud.com/ynotradio/passport-approved-12426/',
    );
    await expect(link.getBoundingClientRect().height).toBe(120);
  },
};

export const Playing: Story = {
  args: { html: player('passport-approved-12426', 60).replace('<iframe', '<iframe title="Demo"') },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link');
    // Keeps the test on this page, even if it clicks before the script loads.
    link.addEventListener('click', (event) => event.preventDefault());
    link.dataset.player = 'about:blank';
    await clickUntil(link, async () => {
      await expect(canvas.getByTitle('Demo')).toHaveFocus();
    });
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.getByTitle('Demo').clientHeight).toBe(60);
  },
};

export const Mobile: Story = { globals: mobile };
