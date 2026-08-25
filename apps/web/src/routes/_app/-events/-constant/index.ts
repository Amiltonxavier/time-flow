export const ActionEventType = {
  CONFIRM: 'confirm',
  START: 'start',
  COMPLETE: 'complete',
  CANCEL: 'cancel',
  POSTPONE: 'postpone',
  RESCHEDULE: 'reschedule',
  EDIT: 'edit',
  DELETE: 'delete',
} as const

export type ActionEventType = (typeof ActionEventType)[keyof typeof ActionEventType]