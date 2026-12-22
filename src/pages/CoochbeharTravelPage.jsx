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
import BUSINESSES from "../config/businesses.json";

const COOCHBEHAR = BUSINESSES.coochbeharTravel;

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
  ["Country", "India"],
];

const services = [
  {
    title: "Domestic Group Tours",
    description: "Carefully planned group departures across India, combining sightseeing, accommodation, transportation and meal arrangements according to the respective tour programme.",
  },
  {
    title: "International Group Tours",
    description: "Curated international travel experiences across Asia and beyond. Our international group departures are personally accompanied by members of our management team, ensuring personalised assistance and greater peace of mind throughout the journey.",
  },
  {
    title: "Premium & Customised Holidays",
    description: "Tailor-made travel experiences designed around individual preferences, budgets and travel requirements, with carefully selected accommodation, private transportation and personalised itineraries.",
  },
  {
    title: "Corporate & Institutional Travel",
    description: "Dedicated travel solutions for corporate organisations, business associates, schools, colleges, universities and other institutions, including incentive tours, educational excursions and organised group travel.",
  },
];

const reasons = [
  "Trusted travel expertise since 1994.",
  "Family-managed business with personalised customer assistance.",
  "Owner-accompanied international group departures.",
  "Carefully planned domestic and international itineraries.",
  "Premium and customised holiday experiences.",
  "Established network of travel partners and service providers.",
  "Customer assistance throughout the travel journey.",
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
          <h1 className="max-w-4xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">Coochbehar Travel</h1>
          <h2 className="mt-3 max-w-4xl font-display text-xl font-bold text-primary-300 sm:text-2xl">
            Your Trusted Travel Partner Since 1994
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/80">
            Established in 1994, Coochbehar Travel is a family-managed travel organisation based in
            West Bengal, India. With over three decades of experience in the travel and tourism
            industry, we have built our reputation on trust, personalised service, professional travel
            management and enduring customer relationships.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <BadgeCheck className="text-blue-600" />
                <h2 className="font-display text-xl font-bold text-navy">About Us</h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                What began as a traditional travel business has evolved into a comprehensive travel
                organisation offering domestic and international holidays, organised group departures,
                premium customised travel experiences, corporate travel solutions and educational tours.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                At Coochbehar Travel, we believe that travelling is not simply about visiting destinations —
                it is about discovering new experiences, creating beautiful memories and building meaningful
                connections.
              </p>
            </div>

            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Building2 className="text-orange-500" />
                <h2 className="font-display text-xl font-bold text-navy">Our Travel Services</h2>
              </div>
              <div className="mt-5 space-y-5">
                {services.map((service) => (
                  <div key={service.title}>
                    <h3 className="font-display text-base font-bold text-navy">{service.title}</h3>
                    <p className="mt-1 text-sm leading-7 text-slate-600">{service.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Why Travel With Us?</h2>
              <ul className="mt-4 space-y-3">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-2 text-sm leading-6 text-slate-600">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Our Vision</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Our vision is to combine generations of travel industry experience with modern technology
                to create a more accessible, transparent and personalised travel ecosystem.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                We aim to continually enhance the customer experience through digital innovation,
                professional travel planning and reliable service, while preserving the values and
                relationships that have defined Coochbehar Travel since 1994.
              </p>
            </div>

            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Our Association With Gantabyaa</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Gantabyaa is a modern digital travel brand associated with Coochbehar Travel, created to
                bring traditional travel expertise and technology-driven travel planning together.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Through the Gantabyaa website and its digital platforms, travellers can explore destinations,
                discover tour packages and submit enquiries for personalised travel experiences.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Cooch Behar Travel and Gantabyaa operate as associated but independently registered
                businesses, maintaining separate legal identities and GST registrations. The responsible
                service provider for each booking or transaction is identified in the relevant quotation,
                booking confirmation and invoice.
              </p>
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

            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-navy">Registered Business Information</h2>
              <dl className="mt-4 space-y-3">
                {details.map(([label, value]) => (
                  <div key={label} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</dt>
                    <dd className="mt-1 text-sm font-semibold text-navy">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-slate-700">
              <ShieldCheck size={20} className="mb-2 text-blue-700" />
              Coochbehar Travel and Gantabyaa maintain separate legal identities and GST registrations.
              The responsible service provider is identified on each quotation, booking confirmation and invoice.
            </div>

            <div className="card p-6">
              <h2 className="font-display text-lg font-bold text-navy">Associated Digital Travel Platform</h2>
              <a href="https://www.gantabyaa.com" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-blue-700 hover:underline">
                www.gantabyaa.com
              </a>
            </div>
          </aside>
        </div>

        <div className="mt-10 rounded-2xl bg-navy p-6 text-center text-white sm:p-8">
          <p className="font-display text-xl font-bold">
            Coochbehar Travel — Your Trusted Travel Partner Since 1994.
          </p>
          <p className="mt-2 text-sm text-white/70">
            Over three decades of trust. A new generation of travel experiences.
          </p>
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
