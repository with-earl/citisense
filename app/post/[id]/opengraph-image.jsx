import { OG_SIZE, postCard, siteCard } from '../../../src/server/ogCard.jsx';
import { getPostPreview, summarize } from '../../../src/server/postPreview.js';

// Sharing card for a post: summary, status track, barangay (design-audit §12.9).
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'A CitiSense post and its status';

export default async function PostImage({ params }) {
  const { id } = await params;
  const post = await getPostPreview(id);
  if (!post) return siteCard();
  return postCard({
    content: summarize(post.content, 110),
    status: post.status,
    place: [post.barangay, post.service].filter(Boolean).join(' · '),
  });
}
