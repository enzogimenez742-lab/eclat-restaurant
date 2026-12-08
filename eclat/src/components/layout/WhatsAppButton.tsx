import { MessageCircle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

/** Enlace directo a WhatsApp con un mensaje de consulta predefinido. */
export function WhatsAppButton() {
  const whatsapp = useAppStore((s) => s.settings.whatsapp);
  const message = encodeURIComponent('Hola ÉCLAT, quisiera consultar por una reserva.');
  const href = `https://wa.me/${whatsapp}?text=${message}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Consultar por WhatsApp"
      className="fixed bottom-6 left-4 z-40 mb-[env(safe-area-inset-bottom)] flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-medium text-white shadow-depth transition hover:scale-105 hover:shadow-glow sm:bottom-8 sm:left-8"
    >
      <MessageCircle className="h-5 w-5" aria-hidden />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
