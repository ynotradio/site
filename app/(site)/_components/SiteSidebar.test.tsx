import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SiteSidebar } from './SiteSidebar';

describe('SiteSidebar', () => {
  it('renders current ads as linked images', () => {
    render(
      <SiteSidebar
        ads={[
          {
            id: 1,
            name: 'Sponsor',
            picUrl: 'https://img/ad.jpg',
            webUrl: 'https://sponsor.example',
          },
        ]}
      />,
    );
    expect(screen.getByRole('img', { name: 'Sponsor' })).toHaveAttribute(
      'src',
      'https://img/ad.jpg',
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://sponsor.example');
  });

  it('omits the ads box when there are none', () => {
    render(<SiteSidebar ads={[]} />);
    expect(document.querySelector('.ads')).toBeNull();
    expect(screen.getByText('Follow Y-Not Radio on MixCloud')).toBeInTheDocument();
  });
});
