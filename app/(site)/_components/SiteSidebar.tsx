import type { Ad } from '../_lib/shell';

export type SiteSidebarProps = { ads: Ad[] };

/** Port of src/partials/_featured_concerts_and_ads.php. */
export const SiteSidebar = ({ ads }: SiteSidebarProps) => (
  <>
    {ads.length > 0 ? (
      <div className="feature-box ads">
        {ads.map((ad) => (
          <div key={ad.id}>
            <a href={ad.webUrl} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ad.picUrl} alt={ad.name} />
            </a>
          </div>
        ))}
      </div>
    ) : null}
    <div className="feature-box">
      <h3>Follow Y-Not Radio on MixCloud</h3>
      <iframe
        title="Follow Y-Not Radio on MixCloud"
        width="218"
        height="250"
        src="https://www.mixcloud.com/widget/follow/?dark=1&u=%2Fynotradio%2F&hide_followers=1"
        frameBorder="0"
      />
    </div>
  </>
);
