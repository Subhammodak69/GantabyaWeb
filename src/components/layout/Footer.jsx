import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";
import CONTACTS from "../../config/contacts.json";
import BUSINESSES from "../../config/businesses.json";
import CoochbeharTravelLogo from "../CoochbeharTravelLogo";

const primaryWhatsApp = CONTACTS.whatsapp[0];
const GANTABYAA = BUSINESSES.gantabyaa;
const LEGACY_BUSINESS = BUSINESSES.coochbeharTravel;
const whatsappLink = (contact) => `https://wa.me/${contact.number.replace(/\D/g, "")}`;

const QUICK_LINKS = [
  { label: "Home", path: "/" },
  { label: "All Tours", path: "/tours" },
  { label: "Public Leaderboard", path: "/leaderboard" },
  { label: "Custom Tour", path: "/custom-tour-enquiry" },
  { label: "Contact Us", path: "/contact" },
  { label: "About Us", path: "/about" },
  { label: "About Coochbehar Travel", path: "/coochbehar-travel" },
  { label: "Privacy Policy", path: "/privacy-policy" },
  { label: "Terms of Service", path: "/terms-of-service" },
  { label: "Cancellation & Refund Policy", path: "/cancellation-refund-policy" },
];

const TOUR_CATEGORIES = [
  { label: "Featured Tours", path: "/tours?is_featured=true" },
  { label: "Domestic Tours", path: "/tours?type=DOMESTIC" },
  { label: "International Tours", path: "/tours?type=INTERNATIONAL" },
  { label: "Special Offers", path: "/tours?badge=SPECIAL_OFFER" },
];

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white p-1">
                <img src="/gantabyaa-transparent-192.png" alt="Gantabyaa" className="h-full w-full object-contain" />
              </span>
              <div>
                <h3 className="text-base font-bold leading-none">Gantabyaa</h3>
                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.15em] text-primary-300">Coochbehar Travel · Since {LEGACY_BUSINESS.established}</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-white/70">
              Thoughtful journeys across India and beyond, crafted for the moments you'll remember forever.
              Inspired by Coochbehar Travel's travel experience since {LEGACY_BUSINESS.established}.
            </p>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-300">Associated Business</p>
              <CoochbeharTravelLogo compact className="mt-3" />
              <p className="mt-2 text-xs leading-5 text-white/65">
                {BUSINESSES.relationship}
              </p>
              <p className="mt-2 text-[11px] leading-5 text-white/60">
                {LEGACY_BUSINESS.tradeName} · Legal name: {LEGACY_BUSINESS.legalName}<br />
                {LEGACY_BUSINESS.businessType} · GSTIN: {LEGACY_BUSINESS.gstin}<br />
                Established: {LEGACY_BUSINESS.established}<br />
                {LEGACY_BUSINESS.addressLines.join(", ")}<br />
                {LEGACY_BUSINESS.phone} · {LEGACY_BUSINESS.email}
              </p>
              <Link to="/coochbehar-travel" className="mt-2 inline-block text-xs font-bold text-white hover:text-primary-300">
                About Coochbehar Travel
              </Link>
            </div>
            {/* Social Icons */}
            <div className="mt-5 flex items-center gap-3">
              <a href="https://www.facebook.com/profile.php?id=61594802771116" target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-primary hover:text-white" aria-label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href="https://www.instagram.com/gantabyaa.travels" target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-primary hover:text-white" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
              <a href="https://x.com/Gantabyaa" target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-[#1DA1F2] hover:text-white" aria-label="X">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9017 2H22.5816L14.541 10.6063L24 22H16.594L10.996 15.176L4.607 22H0.926L9.413 12.95L0.5 2H8.094L13.213 8.188L18.9017 2ZM17.656 19.8H19.682L6.485 4.08H4.35L17.656 19.8Z"/></svg>
              </a>
              <a href="https://www.youtube.com/@Gantabyaa.Travels" target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-[#FF0000] hover:text-white" aria-label="YouTube">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
              <a
                href={whatsappLink(primaryWhatsApp)}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-[#25D366] hover:text-white"
                aria-label="WhatsApp"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map(({ label, path }) => (
                <li key={path}>
                  <Link to={path} className="text-sm text-white/65 transition hover:text-primary-300 hover:translate-x-1 inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Tour Categories */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Explore Tours</h4>
            <ul className="space-y-2.5">
              {TOUR_CATEGORIES.map(({ label, path }) => (
                <li key={path}>
                  <Link to={path} className="text-sm text-white/65 transition hover:text-primary-300 hover:translate-x-1 inline-block">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Get in Touch</h4>
            <ul className="space-y-3">
              {CONTACTS.phones.map((contact) => (
                <li key={`phone-${contact.number}`}>
                  <a href={`tel:${contact.number}`} className="flex items-start gap-2.5 text-sm text-white/65 transition hover:text-white">
                    <Phone size={15} className="mt-0.5 flex-shrink-0 text-primary-300" />
                    <span>{contact.display || contact.number}</span>
                  </a>
                </li>
              ))}
              {CONTACTS.emails.map((contact) => (
                <li key={`email-${contact.address}`}>
                  <a href={`mailto:${contact.address}`} className="flex items-start gap-2.5 text-sm text-white/65 transition hover:text-white">
                    <Mail size={15} className="mt-0.5 flex-shrink-0 text-primary-300" />
                    <span>{contact.address}</span>
                  </a>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-sm text-white/65">
                <MapPin size={15} className="mt-0.5 flex-shrink-0 text-primary-300" />
                <span>{LEGACY_BUSINESS.addressLines.join(", ")}</span>
              </li>
            </ul>

            {/* App Download CTA */}
            <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4">
              <p className="text-sm font-semibold text-white/90">Gantabyaa Mobile App</p>
              <p className="mt-1 text-xs text-white/60">Coming soon on Google Play</p>
            </div>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-7xl border-t border-white/10 px-4 py-8 sm:px-6" aria-labelledby="footer-business-info">
        <h2 id="footer-business-info" className="mb-5 font-display text-xl font-bold">Registered Business Information</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl bg-white/5 p-5">
            <h3 className="font-display text-lg font-bold">{GANTABYAA.tradeName}</h3>
            <dl className="mt-3 space-y-2 text-sm leading-6 text-white/70">
              <div><dt className="inline font-semibold text-white/90">Proprietor: </dt><dd className="inline">{GANTABYAA.legalName}</dd></div>
              <div><dt className="inline font-semibold text-white/90">GSTIN: </dt><dd className="inline">{GANTABYAA.gstin}</dd></div>
              <div><dt className="inline font-semibold text-white/90">Constitution: </dt><dd className="inline">{GANTABYAA.businessType} · India</dd></div>
              <div><dt className="inline font-semibold text-white/90">Established: </dt><dd className="inline">{GANTABYAA.established}</dd></div>
              <div><dt className="inline font-semibold text-white/90">Registered address: </dt><dd className="inline">{GANTABYAA.addressLines.length ? GANTABYAA.addressLines.join(", ") : "Please refer to the registered business documents."}</dd></div>
              <div><dt className="inline font-semibold text-white/90">Email: </dt><dd className="inline"><a className="hover:text-primary-300" href={`mailto:${GANTABYAA.email}`}>{GANTABYAA.email}</a></dd></div>
            </dl>
          </article>
          <article className="rounded-xl bg-white/5 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-300">Associated legacy business</p>
            <h3 className="mt-2 font-display text-lg font-bold">{LEGACY_BUSINESS.tradeName}</h3>
            <p className="mt-1 font-semibold text-primary-300">Your Trusted Travel Partner Since {LEGACY_BUSINESS.established}</p>
            <dl className="mt-3 space-y-2 text-sm leading-6 text-white/70">
              <div><dt className="inline font-semibold text-white/90">Proprietor: </dt><dd className="inline">{LEGACY_BUSINESS.legalName}</dd></div>
              <div><dt className="inline font-semibold text-white/90">GSTIN: </dt><dd className="inline">{LEGACY_BUSINESS.gstin}</dd></div>
              <div><dt className="inline font-semibold text-white/90">Address: </dt><dd className="inline">{LEGACY_BUSINESS.addressLines.join(", ")}</dd></div>
              <div><a className="hover:text-primary-300" href={`mailto:${LEGACY_BUSINESS.email}`}>{LEGACY_BUSINESS.email}</a></div>
            </dl>
            <Link to="/coochbehar-travel" className="mt-3 inline-block text-sm font-bold text-primary-300 hover:text-white">About Coochbehar Travel</Link>
          </article>
        </div>
        <p className="mt-4 text-sm leading-6 text-white/60">{BUSINESSES.relationship}</p>
      </section>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-navy-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/50 sm:flex-row sm:px-6">
          <span>© {new Date().getFullYear()} Gantabyaa · All rights reserved</span>
          <span>Gantabyaa · Associated with Coochbehar Travel</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="transition hover:text-white">Privacy Policy</Link>
            <span>·</span>
            <Link to="/terms-of-service" className="transition hover:text-white">Terms of Service</Link>
            <span>·</span>
            <span>Explore · Identify · Reinvent</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
