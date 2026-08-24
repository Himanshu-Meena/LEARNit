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

export const ROLE_LABELS = {
  [ROLES.TRAINEE]: 'Trainee',
  [ROLES.TRAINER]: 'Trainer',
  [ROLES.ADMIN]: 'Admin',
};

export const STATUS_COLORS = {
  [USER_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
  [USER_STATUS.ACTIVE]: 'bg-green-100 text-green-800',
  [USER_STATUS.REJECTED]: 'bg-red-100 text-red-800',
  [USER_STATUS.DEACTIVATED]: 'bg-gray-100 text-gray-800',
};
