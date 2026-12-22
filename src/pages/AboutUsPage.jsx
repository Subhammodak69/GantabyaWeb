import { Link } from "react-router-dom";
import { Building2, Landmark } from "lucide-react";
import Seo from "../components/Seo";
import BUSINESSES from "../config/businesses.json";

const GANTABYAA_DETAILS = [
  ["Registered Trade Name", BUSINESSES.gantabyaa.tradeName],
  ["Legal Name", BUSINESSES.gantabyaa.legalName],
  ["Business Constitution", BUSINESSES.gantabyaa.businessType],
  ["GSTIN", BUSINESSES.gantabyaa.gstin],
  ["Registered Address", BUSINESSES.gantabyaa.addressLines.length ? BUSINESSES.gantabyaa.addressLines.join(", ") : "Please refer to the registered business documents."],
  ["Country", "India"],
];

const offerings = [
  {
    title: "International Travel Experiences",
    text: "Discover carefully curated international group departures, premium holidays and personalised travel experiences across the world.",
  },
  {
    title: "Domestic Holidays",
    text: "Explore India's diverse landscapes, cultural heritage, mountains, beaches and extraordinary destinations through thoughtfully planned travel programmes.",
  },
  {
    title: "Premium & Luxury Travel",
    text: "Experience refined holidays featuring carefully selected accommodation, exceptional experiences, comfortable transportation and personalised travel arrangements.",
  },
  {
    title: "Customised Holidays",
    text: "Create your own journey with tailor-made itineraries designed around your interests, preferences, travel dates and budget. Whether it is a family holiday, honeymoon, private group tour or an exclusive luxury retreat, we endeavour to make every journey distinctive.",
  },
  {
    title: "Corporate & Institutional Travel",
    text: "Professional travel solutions for corporate organisations, educational institutions, incentive groups and private organisations, tailored to their specific requirements.",
  },
  {
    title: "Digital Travel Planning",
    text: "Discover destinations, explore available tour packages and connect with our travel team through the Gantabyaa digital platform.",
  },
];

const values = [
  ["Trust", "Building lasting relationships through transparency, integrity and dependable service."],
  ["Personalisation", "Recognising the unique preferences and expectations of every traveller."],
  ["Quality", "Delivering thoughtfully planned and carefully curated travel experiences."],
  ["Innovation", "Embracing technology to simplify and enhance the travel planning experience."],
  ["Customer Commitment", "Supporting travellers throughout their journey."],
  ["Responsible Travel", "Encouraging respect for local cultures, communities and the destinations we explore."],
];

export default function AboutUsPage() {
  return (
    <div className="bg-slate-50">
      <Seo
        title="About Gantabyaa | Explore. Identify. Reinvent."
        description="Learn about Gantabyaa's heritage, travel services, mission, values and association with Coochbehar Travel."
        path="/about"
        robots="index,follow"
      />

      <section className="bg-navy px-4 pb-14 pt-12 text-white sm:px-6 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-300">About Gantabyaa</p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Explore. Identify. Reinvent.</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/80">
            Gantabyaa is a new-generation digital travel brand that brings together traditional travel
            expertise, personalised service and modern technology to redefine the way people discover,
            plan and experience travel.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="space-y-8">
          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">Who We Are</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Associated with Coochbehar Travel, an established travel organisation since 1994,
              Gantabyaa draws upon over three decades of industry experience while embracing the
              evolving needs of modern travellers.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              We believe that every traveller is different, and every journey deserves a personal touch.
              Our approach combines carefully curated travel experiences with digital convenience,
              allowing travellers to explore the world with greater confidence, comfort and flexibility.
            </p>
          </article>

          <article className="card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <Landmark className="text-primary" />
              <h2 className="font-display text-xl font-bold text-navy">Our Heritage. Our New Beginning.</h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Coochbehar Travel has built its legacy through decades of customer trust, dedicated
              service, personalised assistance and practical travel industry experience.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gantabyaa represents a new chapter in that journey — an initiative to combine established
              travel expertise with technology, innovation and a more personalised approach to holiday
              planning. While our roots are built on experience, our future is driven by innovation.
            </p>
          </article>

          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">What We Offer</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {offerings.map((offering) => (
                <div key={offering.title} className="rounded-xl border border-slate-200 p-4">
                  <h3 className="font-display text-base font-bold text-navy">{offering.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{offering.text}</p>
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-6 md:grid-cols-2">
            <article className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Our Mission</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                To simplify travel planning by combining trusted industry expertise, personalised
                customer service and modern technology, making meaningful travel experiences more
                accessible, convenient and enjoyable.
              </p>
            </article>
            <article className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy">Our Vision</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                To become a trusted technology-enabled travel brand, recognised for personalised
                experiences, premium travel services, digital innovation and long-term customer
                relationships.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                We aspire to build a comprehensive travel ecosystem that connects travellers with
                carefully curated experiences while continuously improving the quality, convenience
                and transparency of travel planning.
              </p>
            </article>
          </div>

          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">Our Core Values</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {values.map(([title, text]) => (
                <div key={title} className="rounded-xl bg-slate-50 p-4">
                  <h3 className="text-sm font-bold text-navy">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <Building2 className="text-primary" />
              <h2 className="font-display text-xl font-bold text-navy">Our Association With Coochbehar Travel</h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Gantabyaa and Cooch Behar Travel are associated businesses that combine established
              travel industry expertise with modern digital capabilities.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Cooch Behar Travel, established in 1994, brings over three decades of experience in
              domestic and international tourism, organised group departures, customised holidays and
              institutional travel.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gantabyaa represents the digital evolution of this experience, with a focus on
              technology-enabled travel discovery, personalised holiday planning and premium travel
              experiences.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Both businesses operate as separately registered proprietorships, maintaining independent
              legal identities, GST registrations and financial records. The responsible service provider
              for each booking or transaction will be identified in the applicable quotation, booking
              confirmation and invoice.
            </p>
            <Link to="/coochbehar-travel" className="mt-5 inline-block text-sm font-bold text-primary hover:underline">
              Visit the official Coochbehar Travel page
            </Link>
          </article>

          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">Registered Business Information</h2>
            <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
              {GANTABYAA_DETAILS.map(([label, value]) => (
                <div key={label} className="bg-white p-4">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</dt>
                  <dd className="mt-1 text-sm font-semibold text-navy">{value}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">Official Contact Information</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <p><strong className="text-navy">Email:</strong> <a href="mailto:info@gantabyaa.com" className="text-primary hover:underline">info@gantabyaa.com</a></p>
              <p><strong className="text-navy">Website:</strong> <a href="https://www.gantabyaa.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">https://gantabyaa.com</a></p>
              <p><strong className="text-navy">Associated Travel Business:</strong> Cooch Behar Travel — Established 1994.</p>
            </div>
          </article>

          <article className="card p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-navy">A New Generation of Travel</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              At Gantabyaa, we are not simply introducing another travel platform. We are working
              towards a more connected, personalised and technology-enabled travel experience.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Our commitment is to preserve the trust built over generations while creating new
              possibilities for the travellers of tomorrow.
            </p>
          </article>

          <div className="rounded-2xl bg-navy p-6 text-center text-white sm:p-8">
            <p className="font-display text-xl font-bold">Rooted in decades of trust. Inspired by possibilities. Driven by innovation.</p>
            <p className="mt-3 text-sm font-semibold text-primary-300">Gantabyaa — Explore. Identify. Reinvent.</p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/coochbehar-travel" className="btn-primary rounded-xl px-5 py-3 text-sm font-bold">
            View Coochbehar Travel
          </Link>
          <Link to="/contact" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">Contact Us</Link>
        </div>
      </section>
    </div>
  );
}
