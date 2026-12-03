'use client';

import { useEffect, useMemo, useState } from 'react';
import { IconClose } from '@/components/ui/icons.js';
import DiscussPage, { DiscussionComposer } from '../../views/DiscussPage/DiscussPage.jsx';
import { useDiscussions } from '@core/hooks/useDiscussions.js';
import Dialog, { DialogTitle } from '../ui/Dialog.jsx';
import styles from './DiscussionModal.module.css';

export default function DiscussionModal({ post, onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const [parentId, setParentId] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const { discussions } = useDiscussions(post?.id, refresh);
  const replyingTo = useMemo(() => {
    if (!parentId) return null;
    return discussions.find(d => d.id === parentId) ?? null;
  }, [discussions, parentId]);

  useEffect(() => {
    if (post) {
      // Small delay to ensure the DOM is ready for the transition
      const timer = setTimeout(() => setIsVisible(true), 10);
      return () => clearTimeout(timer);
    }
    setIsVisible(false);
  }, [post]);

  if (!post) return null;

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 200); // Match transition duration
  };

  return (
    <Dialog
      onClose={handleClose}
      overlayClassName={[styles.overlay, isVisible ? styles.overlayVisible : ''].join(' ')}
      className={[styles.modal, isVisible ? styles.modalVisible : ''].join(' ')}
    >
        <header className={styles.header}>
          <DialogTitle asChild><h2 className={styles.title}>{post?.user}'s feedback</h2></DialogTitle>
          <button className={styles.closeBtn} onClick={handleClose} aria-label="Close discussion">
            <IconClose size={20} />
          </button>
        </header>
        <div className={styles.content}>
          <DiscussPage 
            post={post} 
            onBack={handleClose} 
            hideComposer 
            onReplyClick={(id) => setParentId(id)}
          />
        </div>
        <footer className={styles.footer}>
          <DiscussionComposer 
            postId={post.id}
            replyingTo={replyingTo}
            onSent={() => {
              setRefresh(prev => prev + 1);
              setParentId(null);
              // Trigger a refresh event for DiscussPage if needed
              window.dispatchEvent(new CustomEvent('citicontrol:refresh-discussions'));
            }}
            onCancelReply={() => setParentId(null)}
          />
        </footer>
    </Dialog>
  );
}
