const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' }

function response(body, status, origin) {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'Origin' } })
}

function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4)
  const binary = atob(base64)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

function decodeJson(value) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)))
}

async function verifyFirebaseToken(token, env) {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('invalid_token')
  const header = decodeJson(parts[0])
  const payload = decodeJson(parts[1])
  if (header.alg !== 'RS256' || !header.kid || payload.aud !== env.FIREBASE_PROJECT_ID || payload.iss !== `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}` || !payload.sub || payload.admin !== true || payload.exp <= Math.floor(Date.now() / 1000)) throw new Error('invalid_token')

  const keysResponse = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com', { cf: { cacheTtl: 3600 } })
  if (!keysResponse.ok) throw new Error('key_server_error')
  const keys = await keysResponse.json()
  const certificate = keys[header.kid]
  if (!certificate) throw new Error('invalid_key')
  const keyData = await crypto.subtle.importKey('spki', pemToDer(certificate), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const valid = await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, keyData, base64UrlToBytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`))
  if (!valid) throw new Error('invalid_signature')
  return payload
}

function pemToDer(pem) {
  return base64UrlToBytes(pem.replace('-----BEGIN CERTIFICATE-----', '').replace('-----END CERTIFICATE-----', '').replace(/\s/g, '').replace(/\+/g, '-').replace(/\//g, '_'))
}

async function hmacSha1Hex(secret, value) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || '*'
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST, OPTIONS' } })
    if (new URL(request.url).pathname !== '/sign' || request.method !== 'POST') return response({ error: 'not_found' }, 404, origin)

    try {
      const authorization = request.headers.get('authorization') || ''
      if (!authorization.startsWith('Bearer ')) return response({ error: 'تسجيل الدخول مطلوب.' }, 401, origin)
      await verifyFirebaseToken(authorization.slice(7), env)
      const body = await request.json()
      const collection = body.collection
      const documentId = String(body.documentId || '')
      const contentType = String(body.contentType || '')
      if (!['programs', 'news'].includes(collection) || !/^[a-zA-Z0-9_-]{1,100}$/.test(documentId) || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(contentType)) return response({ error: 'بيانات الصورة غير صالحة.' }, 400, origin)

      const timestamp = Math.floor(Date.now() / 1000)
      const folder = `kassala-radio/${collection}/${documentId}`
      const signature = await hmacSha1Hex(env.CLOUDINARY_API_SECRET, `folder=${folder}&timestamp=${timestamp}`)
      return response({ uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`, apiKey: env.CLOUDINARY_API_KEY, timestamp, signature, folder }, 200, origin)
    } catch (error) {
      console.error(error)
      return response({ error: 'تعذر التحقق من صلاحية الرفع.' }, 403, origin)
    }
  },
}
