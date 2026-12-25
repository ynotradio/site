import type { Page } from '../../content/pages';

export const banner =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='685' height='150'%3E%3Crect width='100%25' height='100%25' fill='%23c33'/%3E%3C/svg%3E";

export const page: Page = {
  slug: 'donate',
  title: 'Support Y-Not Radio',
  bannerUrl: '',
  centerTitle: false,
  bodyHtml:
    '<center><b>Y-Not Radio is listener supported.</b></center><p>Every donation keeps the station on the air.</p><table class="table"><tr><td>T-shirt</td><td>$25</td></tr></table>',
};
