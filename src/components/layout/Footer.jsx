import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Camera, Video, MessageCircle } from "lucide-react";
import CONTACTS from "../../config/contacts.json";
import BUSINESSES from "../../config/businesses.json";
import CoochbeharTravelLogo from "../CoochbeharTravelLogo";
import { useEffect, useState } from "react";
import { fetchPublicLeaderboardConfiguration } from "../../api";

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

function GantabyaaSocialLinks() {
  const iconClass = "grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white/70 transition hover:bg-primary hover:text-white";
  return (
    <div className="mt-5">
      <p className="text-xs font-bold uppercase tracking-wider text-white/60">Follow Gantabyaa</p>
      <div className="mt-3 flex items-center gap-3">
        <a href="https://www.facebook.com/profile.php?id=61594802771116" target="_blank" rel="noopener noreferrer" className={iconClass} aria-label="Gantabyaa on Facebook"><span className="text-base font-bold">f</span></a>
        <a href="https://www.instagram.com/gantabyaa.travels" target="_blank" rel="noopener noreferrer" className={iconClass} aria-label="Gantabyaa on Instagram"><Camera size={17} /></a>
        <a href="https://x.com/Gantabyaa" target="_blank" rel="noopener noreferrer" className={iconClass} aria-label="Gantabyaa on X"><span className="text-sm font-bold">X</span></a>
        <a href="https://www.youtube.com/@Gantabyaa.Travels" target="_blank" rel="noopener noreferrer" className={iconClass} aria-label="Gantabyaa on YouTube"><Video size={17} /></a>
        <a href={whatsappLink(primaryWhatsApp)} target="_blank" rel="noopener noreferrer" className={`${iconClass} hover:bg-[#25D366]`} aria-label="Gantabyaa on WhatsApp"><MessageCircle size={17} /></a>
      </div>
    </div>
  );
}

export default function Footer() {
  const [leaderboardVisible, setLeaderboardVisible] = useState(false);

  useEffect(() => {
    fetchPublicLeaderboardConfiguration()
      .then((configuration) => setLeaderboardVisible(configuration?.is_visible === true))
      .catch(() => setLeaderboardVisible(false));
  }, []);

  return (
    <footer className="bg-navy text-white">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid items-start gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white p-1">
                <img src="/gantabyaa-transparent-192.png" alt="Gantabyaa" className="h-full w-full object-contain" />
              </span>
              <div>
                <h3 className="text-base font-bold leading-none">Gantabyaa</h3>
                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.15em] text-primary-300">A Unit of Coochbehar Travel</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-white/70">
              Gantabyaa is Coochbehar Travel's digital travel brand, bringing curated journeys, holiday planning and travel services to a new generation of travellers.
            </p>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-300">Coochbehar Travel</p>
              <CoochbeharTravelLogo compact className="mt-3" />
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.15em] text-primary-300">Since {LEGACY_BUSINESS.established}</p>
              <p className="mt-2 text-xs leading-5 text-white/65">
                A family-managed travel business with decades of experience planning domestic and international holidays. Trusted travel partner since {LEGACY_BUSINESS.established}.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-white/55">A separate registered business with its own GST registration.</p>
              <Link to="/coochbehar-travel" className="mt-2 inline-block text-xs font-bold text-white hover:text-primary-300">
                Business details
              </Link>
            </div>
          </div>
          {/* Column 2: Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.filter(({ path }) => path !== "/leaderboard" || leaderboardVisible).map(({ label, path }) => (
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
            <GantabyaaSocialLinks />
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
              <div><dt className="inline font-semibold text-white/90">Constitution: </dt><dd className="inline">{GANTABYAA.businessType}{' \u00b7 '}India</dd></div>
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
              <div><dt className="inline font-semibold text-white/90">Email: </dt><dd className="inline"><a className="hover:text-primary-300" href={`mailto:${LEGACY_BUSINESS.email}`}>{LEGACY_BUSINESS.email}</a></dd></div>
            </dl>
            <Link to="/coochbehar-travel" className="mt-3 inline-block text-sm font-bold text-primary-300 hover:text-white">About Coochbehar Travel</Link>
          </article>
        </div>
        <p className="mt-4 text-sm leading-6 text-white/60">{BUSINESSES.relationship}</p>
      </section>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-navy-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/50 sm:flex-row sm:px-6">
          <span>{'\u00a9'} {new Date().getFullYear()} Gantabyaa {'\u00b7'} All rights reserved</span>
          <span>Gantabyaa {'\u00b7'} Associated with Coochbehar Travel</span>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="transition hover:text-white">Privacy Policy</Link>
            <span>{'\u00b7'}</span>
            <Link to="/terms-of-service" className="transition hover:text-white">Terms of Service</Link>
            <span>{'\u00b7'}</span>
            <span>Explore {'\u00b7'} Identify {'\u00b7'} Reinvent</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
