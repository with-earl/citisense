import { useEffect, useState } from 'react';

/** True while the media query matches; false on the server and first render. */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

// Phones (design-audit §9.7: compact is under 768 px).
export const COMPACT = '(max-width: 767px)';
