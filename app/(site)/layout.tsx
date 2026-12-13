import config from '@payload-config';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPayload } from 'payload';
import type { ReactNode } from 'react';
import headerImage from '../../src/imgs/header_front_2022.png';
import logoImage from '../../src/imgs/ynot-logo.svg';
import '../../src/style/grid.css';
import '../../src/style/typography.css';
import '../../src/style/table.css';
import '../../src/style/forms.css';
import '../../src/style/buttons.css';
import { SiteFooter } from './_components/SiteFooter';
import { SiteHeader } from './_components/SiteHeader';
import { getShellData } from './_lib/shell';
import { LEGACY_SITE_URL, NAV, isSiteLive } from './_lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { template: '%s | Y-Not Radio', default: 'Y-Not Radio' },
  description: 'YNot Radio',
  icons: { icon: `${LEGACY_SITE_URL}/imgs/favicon.ico` },
  robots: isSiteLive() ? undefined : { index: false, follow: false },
};

const SiteLayout = async ({ children }: { children: ReactNode }) => {
  const payload = await getPayload({ config });
  if (!isSiteLive()) {
    const { user } = await payload.auth({ headers: await headers() });
    if (!user) redirect('/admin/login');
  }
  const { onAir, nowPlaying } = await getShellData(payload);

  return (
    <html lang="en">
      <body>
        <div id="container">
          <SiteHeader
            legacyUrl={LEGACY_SITE_URL}
            nav={NAV}
            onAir={onAir}
            nowPlaying={nowPlaying}
            headerImage={headerImage.src}
            logoImage={logoImage.src}
          />
          {children}
        </div>
        <SiteFooter legacyUrl={LEGACY_SITE_URL} year={new Date().getFullYear()} />
      </body>
    </html>
  );
};

export default SiteLayout;
