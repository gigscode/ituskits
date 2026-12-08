export type SubmissionKind = 'subscriber' | 'partnership_enquiry' | 'contact_enquiry'

export type SaveResult = { ok: true } | { ok: false; reason: 'not_configured' }

export const SUBMISSION_NOT_CONFIGURED_MESSAGE =
  'Your details were not saved because the enquiry service is not connected yet. Please try again later.'

// Storage boundary for form submissions. It reports "not configured" until a database
// integration is connected, so the forms never claim a submission was saved when it was not.
export async function saveSubmission(
  _kind: SubmissionKind,
  _record: unknown,
): Promise<SaveResult> {
  return { ok: false, reason: 'not_configured' }
}
