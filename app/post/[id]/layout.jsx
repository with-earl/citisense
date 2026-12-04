import { getPostPreview, summarize } from '../../../src/server/postPreview.js';
import { getStatusMeta } from '../../../src/core/utils/status.js';

// Route title (WCAG 2.4.2) and sharing preview text (design-audit §12.9):
// "{summary} · {status} · CitiSense", or "Post" when the post isn't public.
export async function generateMetadata({ params }) {
  const { id } = await params;
  const post = await getPostPreview(id);
  if (!post) return { title: 'Post' };

  const summary = summarize(post.content);
  const status = getStatusMeta(post.status).label;
  const place = [post.barangay, post.service].filter(Boolean).join(' · ');
  return {
    title: `${summarize(post.content, 50)} · ${status}`,
    description: `${status}${place ? ` · ${place}` : ''}. Raise it on CitiSense.`,
    openGraph: { title: summary, type: 'article' },
  };
}

export default function Layout({ children }) {
  return children;
}
