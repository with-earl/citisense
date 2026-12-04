'use client';

import CitizenLayoutShell from '../../src/components/shell/CitizenLayoutShell.jsx';
import ExplorePage from '../../src/views/ExplorePage/ExplorePage.jsx';

export default function ExploreRoute() {
  return (
    <CitizenLayoutShell routeKey="explore" hideAside backgroundless>
      {({ navigate, setSearchQuery }) => <ExplorePage setPage={navigate} setSearchQuery={setSearchQuery} />}
    </CitizenLayoutShell>
  );
}
