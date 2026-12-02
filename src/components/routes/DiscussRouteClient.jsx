'use client';

import { useParams, useRouter } from 'next/navigation';
import CitizenLayoutShell from '../shell/CitizenLayoutShell.jsx';
import DiscussPage from '../../views/DiscussPage/DiscussPage.jsx';
import FeedCardSkeleton from '../FeedCard/FeedCardSkeleton.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import { useFeed } from '@core/hooks/useFeed.js';

export default function DiscussRouteClient() {
  const params = useParams();
  const router = useRouter();
  const { posts, loading, error, refresh } = useFeed();
  const post = posts.find((item) => String(item.id) === String(params?.id ?? ''));

  let content;
  if (post) content = <DiscussPage post={post} onBack={() => router.back()} />;
  else if (loading) content = <FeedCardSkeleton />;
  else if (error) content = <ErrorState title="Couldn't load this post." onRetry={refresh} />;
  else content = <ErrorState title="Post not found." message="It may have been removed, or the link may be wrong." />;

  return (
    <CitizenLayoutShell routeKey="discuss" discussPost={post}>
      {content}
    </CitizenLayoutShell>
  );
}
