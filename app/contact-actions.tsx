import { contactDetails } from "./contact-details";
import { enquiryUrl } from "./recycling-content";

const handset = "M7 3H4.5A1.5 1.5 0 0 0 3 4.7 19 19 0 0 0 19.3 21a1.5 1.5 0 0 0 1.7-1.5V17l-4.5-2-1.9 2a15 15 0 0 1-7.6-7.6L9 7.5 7 3Z";

const icons = {
  email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  whatsapp: <><path d="M20.4 7.2A9.5 9.5 0 0 0 4 16.4L3 21l4.7-1.2a9.5 9.5 0 0 0 12.7-12.6Z" /><path d={handset} transform="translate(5.8 5.8) scale(.52)" strokeWidth="2.7" /></>,
  phone: <path d={handset} />,
  sms: <><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="M7 9h10m-10 4h6" /></>,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
};

export function ContactIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

const actions = [
  {
    label: "Write an enquiry",
    href: "#enquiry-form",
    icon: "email",
  },
  {
    label: "WhatsApp",
    href: enquiryUrl(),
    external: true,
    icon: "whatsapp",
  },
  {
    label: "Call",
    href: contactDetails.phoneHref,
    icon: "phone",
  },
  {
    label: "SMS",
    href: contactDetails.smsHref,
    icon: "sms",
  },
] satisfies { label: string; href: string; external?: boolean; icon: keyof typeof icons }[];

export default function ContactActions() {
  return (
    <nav className="contact-shortcuts" aria-label="Contact options">
      {actions.map(({ label, href, external, icon }) => (
        <a
          key={label}
          href={href}
          aria-label={external ? `${label} (opens in a new tab)` : label}
          title={label}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          <ContactIcon name={icon} />
        </a>
      ))}
    </nav>
  );
}
