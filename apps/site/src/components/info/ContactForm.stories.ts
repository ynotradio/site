import { expect, userEvent, within } from 'storybook/test';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import ContactForm from './ContactForm.astro';

const meta: Meta<typeof ContactForm> = {
  title: 'Info/ContactForm',
  component: ContactForm,
  args: { browser: 'Example Browser' },
  // White on the shared blue button.
  parameters: legacyContrast,
};

export default meta;
type Story = StoryObj<typeof ContactForm>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const form = canvasElement.querySelector('form')!;
    await expect(form.checkValidity()).toBe(false);

    await userEvent.type(canvas.getByLabelText('Your Name'), 'Pat');
    await userEvent.type(canvas.getByLabelText('Your Email'), 'pat');
    await userEvent.selectOptions(canvas.getByLabelText('Attention'), 'Website Issues');
    await userEvent.type(canvas.getByLabelText('Message'), 'Hello');
    await expect(form.checkValidity()).toBe(false);
    await userEvent.type(canvas.getByLabelText('Your Email'), '@example.com');
    await expect(form.checkValidity()).toBe(true);
    // The names contact.php reads.
    await expect(Object.fromEntries(new FormData(form))).toEqual({
      visitor: 'Pat',
      visitormail: 'pat@example.com',
      attention: '4',
      notes: 'Hello',
      httpref: '',
      httpagent: 'Example Browser',
      action: 'send_mail',
    });
    await expect(form).toHaveAttribute('action', 'https://www.ynotradio.net/contact.php');
  },
};

export const Mobile: Story = { globals: mobile };
