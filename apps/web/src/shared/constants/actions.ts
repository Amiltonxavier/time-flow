export const ACTION_TYPES = {
  VIEW: 'view',
  UPDATE: 'update',
  CREATE: 'create',
  DELETE: 'delete',
  DECLINE: 'decline',
  REVOKE: 'revoke',
} as const

export type ActionType = (typeof ACTION_TYPES)[keyof typeof ACTION_TYPES]