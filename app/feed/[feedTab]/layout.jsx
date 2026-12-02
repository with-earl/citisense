// Route title (WCAG 2.4.2). Pages here are client components, so metadata lives in this layout.
const TITLES = { following: 'Following', barangay: 'Your barangay', neighbor: 'Your barangay' };

export async function generateMetadata({ params }) {
  const { feedTab } = await params;
  return { title: TITLES[feedTab] ?? 'Feed' };
}

export default function Layout({ children }) {
  return children;
}
