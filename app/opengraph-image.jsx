import { OG_SIZE, siteCard } from '../src/server/ogCard.jsx';

// Default sharing card for every page without its own (design-audit §12.9).
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'CitiSense: see what Urdaneta is raising';

export default function SiteImage() {
  return siteCard();
}
