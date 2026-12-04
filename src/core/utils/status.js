// Post statuses: the step on the four-step track and the sentence-case label.
// A plain module so server code (link previews) can use it without the icon library.
export const STATUS_STEPS = ['Under review', 'Verified', 'In progress', 'Resolved'];

const STATUS = {
  'Under Review': { key: 'under_review', label: 'Under review', step: 0 },
  Verified: { key: 'verified', label: 'Verified', step: 1 },
  'In Progress': { key: 'in_progress', label: 'In progress', step: 2 },
  'On Hold': { key: 'on_hold', label: 'On hold', step: 2 },
  Resolved: { key: 'resolved', label: 'Resolved', step: 3 },
  Dismissed: { key: 'dismissed', label: 'Dismissed', step: 0 },
};

export function getStatusMeta(status) {
  return STATUS[status] ?? STATUS['Under Review'];
}
