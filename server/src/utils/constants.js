// Centralized constants — never hardcode role/status strings inline
export const ROLES = {
  TRAINEE: 'trainee',
  TRAINER: 'trainer',
  ADMIN: 'admin',
};

export const USER_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  REJECTED: 'rejected',
  DEACTIVATED: 'deactivated',
};

export const ENROLLMENT_STATUS = {
  ENROLLED: 'enrolled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  DROPPED: 'dropped',
};

export const RESOURCE_TYPE = {
  VIDEO: 'video',
  PRESENTATION: 'presentation',
  DOCUMENT: 'document',
};

export const ANNOUNCEMENT_TYPE = {
  ANNOUNCEMENT: 'announcement',
  NOTIFICATION: 'notification',
  ACHIEVEMENT: 'achievement',
  NEW_CONTENT: 'new-content',
};

export const TARGET_ROLE = {
  ALL: 'all',
  TRAINEE: 'trainee',
  TRAINER: 'trainer',
};

export const COURSE_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
};
