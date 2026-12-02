// Route title (WCAG 2.4.2). Pages here are client components, so metadata lives in this layout.
export async function generateMetadata({ params }) {
  const { username } = await params;
  return { title: `@${decodeURIComponent(username)}` };
}

export default function Layout({ children }) {
  return children;
}
