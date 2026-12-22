import { Link } from "react-router-dom";
import { Building2, Landmark, ShieldCheck } from "lucide-react";
import Seo from "../components/Seo";
import CoochbeharTravelLogo from "../components/CoochbeharTravelLogo";
import COOCHBEHAR from "../config/coochbeharTravel.json";

export default function AboutUsPage() {
  return (
    <div className="bg-slate-50">
      <Seo
        title="About Gantabyaa and Coochbehar Travel"
        description="Learn about Gantabyaa's travel services and its association with Coochbehar Travel, established in 1994."
        path="/about"
        robots="index,follow"
      />
      <section className="bg-navy px-4 pb-14 pt-12 text-white sm:px-6 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Our Story</p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">About Gantabyaa</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
            Gantabyaa creates curated domestic and international travel experiences. Its digital
            presence is associated with Coochbehar Travel, a travel business established in 1994.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="card p-6 sm:p-8">
            <Landmark className="text-primary" />
            <h2 className="mt-4 font-display text-xl font-bold text-navy">Coochbehar Travel Since 1994</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Coochbehar Travel has served travellers for more than 32 years, bringing established
              travel industry experience, local knowledge and customer support to holiday planning.
            </p>
            <CoochbeharTravelLogo compact className="mt-5" />
          </article>

          <article className="card p-6 sm:p-8">
            <Building2 className="text-primary" />
            <h2 className="mt-4 font-display text-xl font-bold text-navy">A Clear Business Association</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Gantabyaa and Coochbehar Travel are associated for digital marketing and travel
              operations. They have separate legal identities and GST registrations. A transaction
              is governed by the business that directly supplies the service and issues the invoice.
            </p>
          </article>
        </div>

        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 shrink-0 text-blue-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-navy">Separate Legal Responsibilities</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Coochbehar Travel is registered as {COOCHBEHAR.businessType} under the legal name
                {" "}{COOCHBEHAR.legalName}, with GSTIN {COOCHBEHAR.gstin}. Gantabyaa's own legal,
                tax and transaction records remain separate and must not be replaced by Coochbehar
                Travel's details.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/coochbehar-travel" className="btn-primary rounded-xl px-5 py-3 text-sm font-bold">
            View Coochbehar Travel Details
          </Link>
          <Link to="/contact" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">Contact Us</Link>
        </div>
      </section>
    </div>
  );
}
