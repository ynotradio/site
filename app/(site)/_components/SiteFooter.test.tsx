import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SiteFooter } from './SiteFooter';

describe('SiteFooter', () => {
  it('links About and Contact to the PHP site', () => {
    render(<SiteFooter legacyUrl="https://www.ynotradio.net" year={2027} />);
    expect(screen.getByText(/Copyright 2027 Y-Not Radio/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About Us' })).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/aboutus.php',
    );
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/contact.php',
    );
  });
});
