import { PhoneIcon, WhatsAppIcon } from '@/components/icons';
import { whatsappUrl } from '@/lib/contact-form';
import { getDictionary, type Locale } from '@/lib/i18n';
import { ChatNudge } from './ChatNudge';
import { business } from '@/lib/site';

/**
 * Persistent, non-blocking contact actions (replaces the legacy 20-second popup).
 * Mobile: bottom bar with Call + WhatsApp. Desktop: floating WhatsApp button.
 */
export function FloatingContact({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <>
      <div className="bg-navy-950/95 fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-white/10 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <a href={`tel:${business.phone}`} data-track-location="sticky_bar" className="btn btn-gold min-h-11 py-2 text-sm">
          <PhoneIcon /> {t.cta.call}
        </a>
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-track-location="sticky_bar"
          className="btn btn-whatsapp min-h-11 py-2 text-sm"
        >
          <WhatsAppIcon /> {t.cta.whatsapp}
        </a>
      </div>
      <a
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        data-track-location="floating"
        aria-label={t.cta.whatsappLong}
        className="pulse-ring bg-whatsapp fixed bottom-6 z-40 hidden h-14 w-14 place-items-center rounded-full text-3xl text-white shadow-lg transition-transform hover:scale-105 md:grid ltr:right-6 rtl:left-6"
      >
        <WhatsAppIcon />
      </a>
      <ChatNudge text={t.convert.nudge} closeLabel={t.convert.nudgeClose} href={whatsappUrl(t.convert.waGeneral)} />
    </>
  );
}
