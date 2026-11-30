import { MessageCircle, Phone } from 'lucide-react'

type WhatsAppIconProps = { size?: number }

export function WhatsAppIcon({ size = 24 }: WhatsAppIconProps) {
  return <span className="whatsapp-mark" style={{ width: size + 20, height: size + 20 }} aria-hidden="true">
    <MessageCircle size={size} strokeWidth={2.2} />
    <Phone className="whatsapp-mark__phone" size={Math.round(size * 0.43)} strokeWidth={3} />
  </span>
}
