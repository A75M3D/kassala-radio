export const getWhatsAppHref = (value: string): string | null => {
  const input = value.trim()
  if (!input) return null

  try {
    const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`
    const url = new URL(candidate)
    const whatsappHosts = new Set(['wa.me', 'www.wa.me', 'api.whatsapp.com', 'www.whatsapp.com', 'web.whatsapp.com'])
    if (url.protocol === 'https:' && whatsappHosts.has(url.hostname.toLowerCase())) return url.href
  } catch {
    // If the value is a phone number rather than a URL, normalize it below.
  }

  const digits = input.replace(/\D/g, '')
  return digits.length >= 7 ? `https://wa.me/${digits}` : null
}

export const getTelephoneHref = (value: string): string | null => {
  const number = value.trim().replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
  return /\d/.test(number) ? `tel:${number}` : null
}

export const getSafeExternalHref = (value: string): string | null => {
  const input = value.trim()
  if (!input) return null

  try {
    const candidate = /^https?:\/\//i.test(input) ? input : `https://${input}`
    const url = new URL(candidate)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}
