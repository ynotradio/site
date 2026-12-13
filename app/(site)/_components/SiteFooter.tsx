export type SiteFooterProps = { legacyUrl: string; year: number };

export const SiteFooter = ({ legacyUrl, year }: SiteFooterProps) => (
  <footer>
    Copyright {year} Y-Not Radio
    <br />
    <a href={`${legacyUrl}/aboutus.php`}>About Us</a> |{' '}
    <a href={`${legacyUrl}/contact.php`}>Contact</a>
  </footer>
);
