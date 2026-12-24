import config from '@payload-config';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import { ConcertsTable } from '../_components/ConcertsTable';
import { SiteSidebar } from '../_components/SiteSidebar';
import { getUpcomingConcerts } from '../_lib/concerts';
import { getCurrentAds } from '../_lib/shell';

export const metadata: Metadata = { title: 'Concerts' };

const ConcertsPage = async () => {
  const payload = await getPayload({ config });
  const [concerts, ads] = await Promise.all([getUpcomingConcerts(payload), getCurrentAds(payload)]);

  return (
    <div className="row">
      <div className="nine columns content">
        <h1>Concerts</h1>
        <ConcertsTable concerts={concerts} />
      </div>
      <div className="three columns">
        <SiteSidebar ads={ads} />
      </div>
    </div>
  );
};

export default ConcertsPage;
