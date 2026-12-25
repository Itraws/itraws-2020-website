import 'server-only'

import { cookies, draftMode } from 'next/headers'
import { PREVIEW_TOKEN_COOKIE, resolvePreviewState, type PreviewState } from './preview'

export async function getPreviewState(): Promise<PreviewState> {
  const draft = await draftMode()
  if (!draft.isEnabled) {
    return { isPreview: false, expired: false, previewToken: undefined }
  }
  const token = (await cookies()).get(PREVIEW_TOKEN_COOKIE)?.value
  return resolvePreviewState({ draftEnabled: true, token })
}
