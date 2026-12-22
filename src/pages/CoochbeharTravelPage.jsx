import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import Seo from "../components/Seo";
import CoochbeharTravelLogo from "../components/CoochbeharTravelLogo";
import COOCHBEHAR from "../config/coochbeharTravel.json";

const schema = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: COOCHBEHAR.tradeName,
  legalName: COOCHBEHAR.legalName,
  foundingDate: COOCHBEHAR.established,
  url: "https://gantabyaa.com/coochbehar-travel",
  telephone: COOCHBEHAR.phoneHref,
  email: COOCHBEHAR.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: COOCHBEHAR.addressLines.slice(0, 3).join(", "),
    addressLocality: "Cooch Behar",
    addressRegion: "West Bengal",
    postalCode: "736101",
    addressCountry: "IN",
  },
};

const details = [
  ["Legal Name", COOCHBEHAR.legalName],
  ["Registered Trade Name", COOCHBEHAR.tradeName],
  ["Business Constitution", COOCHBEHAR.businessType],
  ["GSTIN", COOCHBEHAR.gstin],
  ["Established", COOCHBEHAR.established],
];

export default function CoochbeharTravelPage() {
  const whatsappUrl = `https://wa.me/${COOCHBEHAR.whatsapp}?text=${encodeURIComponent("Hello Cooch Behar Travel, I would like to make a travel enquiry.")}`;

  return (
    <div className="bg-slate-50">
      <Seo
        title="Coochbehar Travel - Official Business Information"
        description="Official Coochbehar Travel business details, registered office, GSTIN, contact information and association with Gantabyaa."
        path="/coochbehar-travel"
        robots="index,follow"
        schema={schema}
      />

      <section className="bg-navy px-4 pb-14 pt-12 text-white sm:px-6 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <CoochbeharTravelLogo className="mb-8 rounded-2xl bg-white px-5 py-4" />
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Official Business Information</p>
          <h1 className="max-w-4xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Coochbehar Travel – Your Trusted Travel Partner Since 1994
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/80">
            With more than 32 years of travel industry experience, Coochbehar Travel has built a trusted
            legacy of helping travellers plan dependable holidays, custom itineraries and memorable journeys.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <BadgeCheck className="text-blue-600" />
                <h2 className="font-display text-xl font-bold text-navy">About Coochbehar Travel</h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Established in 1994, Coochbehar Travel is a sole proprietorship led by Lipika Chakraborty.
                Over 32+ years, the business has developed practical travel expertise and long-standing
                customer relationships across domestic and international travel planning.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Coochbehar Travel and Gantabyaa are associated for digital presence and travel-related
                services, but they remain separate legal and taxation identities. Each business is
                responsible for the services, transactions and tax records that it directly provides.
              </p>
            </div>

            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Building2 className="text-orange-500" />
                <h2 className="font-display text-xl font-bold text-navy">Registered Business Details</h2>
              </div>
              <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
                {details.map(([label, value]) => (
                  <div key={label} className="bg-white p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</dt>
                    <dd className="mt-1 text-sm font-semibold text-navy">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-navy">Official Contact</h2>
              <div className="mt-5 space-y-4 text-sm text-slate-600">
                <a href={`tel:${COOCHBEHAR.phoneHref}`} className="flex items-center gap-3 hover:text-blue-700">
                  <Phone size={18} className="text-blue-600" /> {COOCHBEHAR.phone}
                </a>
                <a href={`mailto:${COOCHBEHAR.email}`} className="flex items-center gap-3 break-all hover:text-blue-700">
                  <Mail size={18} className="text-blue-600" /> {COOCHBEHAR.email}
                </a>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700">
                  <MessageCircle size={18} /> WhatsApp Enquiry
                </a>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-navy">Registered Office</h2>
              <div className="mt-4 flex items-start gap-3 text-sm leading-6 text-slate-600">
                <MapPin size={18} className="mt-1 shrink-0 text-orange-500" />
                <address className="not-italic">
                  {COOCHBEHAR.addressLines.map((line) => <span key={line} className="block">{line}</span>)}
                </address>
              </div>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-slate-700">
              <ShieldCheck size={20} className="mb-2 text-blue-700" />
              This page is maintained for Meta Business Verification and official digital presence.
              It does not merge the legal identities or GST registrations of Coochbehar Travel and Gantabyaa.
            </div>
          </aside>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/contact" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">Contact Us</Link>
          <Link to="/privacy-policy" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">Privacy Policy</Link>
          <Link to="/about" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">About Gantabyaa</Link>
        </div>
      </section>
    </div>
  );
}
