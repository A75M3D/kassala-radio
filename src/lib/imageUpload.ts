import { getIdToken } from 'firebase/auth'
import { firebaseAuth } from './firebase'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
const signerUrl = String(import.meta.env.VITE_IMAGE_SIGNER_URL || '').replace(/\/$/, '')

function validateImage(file: File) {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) throw new Error('صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP أو GIF.')
  if (file.size > MAX_IMAGE_SIZE) throw new Error('حجم الصورة يتجاوز 5 ميجابايت.')
}

export async function uploadAdminImage(file: File, collection: 'programs' | 'news', documentId: string) {
  validateImage(file)
  if (!signerUrl) throw new Error('رفع الصور غير مهيأ بعد. أضف VITE_IMAGE_SIGNER_URL إلى إعدادات النشر.')
  const user = firebaseAuth?.currentUser
  if (!user) throw new Error('يجب تسجيل الدخول بحساب الإدارة قبل رفع الصورة.')

  const idToken = await getIdToken(user, true)
  const signResponse = await fetch(`${signerUrl}/sign`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ collection, documentId, contentType: file.type }),
  })
  const signed = await signResponse.json() as { uploadUrl?: string; apiKey?: string; timestamp?: number; signature?: string; folder?: string; error?: string }
  if (!signResponse.ok || !signed.uploadUrl || !signed.apiKey || !signed.timestamp || !signed.signature || !signed.folder) throw new Error(signed.error || 'تعذر تجهيز رفع الصورة الآمن.')

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', signed.apiKey)
  formData.append('timestamp', String(signed.timestamp))
  formData.append('signature', signed.signature)
  formData.append('folder', signed.folder)
  const uploadResponse = await fetch(signed.uploadUrl, { method: 'POST', body: formData })
  const uploaded = await uploadResponse.json() as { secure_url?: string; error?: { message?: string } }
  if (!uploadResponse.ok || !uploaded.secure_url) throw new Error(uploaded.error?.message || 'فشل رفع الصورة إلى التخزين.')
  return uploaded.secure_url
}
