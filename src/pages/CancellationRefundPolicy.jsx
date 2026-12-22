import { Link } from "react-router-dom";
import { RefreshCcw } from "lucide-react";
import Seo from "../components/Seo";

export default function CancellationRefundPolicy() {
  return (
    <div className="bg-slate-50">
      <Seo
        title="Cancellation and Refund Policy | Gantabyaa"
        description="Cancellation and refund policy for Gantabyaa and Coochbehar Travel travel services."
        path="/cancellation-refund-policy"
        robots="index,follow"
      />
      <section className="bg-navy px-4 pb-12 pt-12 text-white sm:px-6">
        <div className="mx-auto max-w-4xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Legal Information</p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Cancellation & Refund Policy</h1>
          <p className="mt-3 text-sm leading-7 text-white/80">
            This policy explains which business is responsible for cancellations and refunds.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <article className="card p-6 sm:p-8">
          <RefreshCcw className="text-primary" />
          <h2 className="mt-4 font-display text-xl font-bold text-navy">Business Responsibility</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Cancellation and refund terms are determined by the registered business that supplies the
            service and appears on the invoice or booking confirmation. Gantabyaa and Coochbehar Travel
            maintain separate legal and taxation identities, so a cancellation request must be sent to
            the contact details shown on the relevant confirmation.
          </p>
          <h2 className="mt-8 font-display text-xl font-bold text-navy">Cancellation Requests</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Submit requests in writing with the booking reference, traveller name and cancellation date.
            Supplier charges, non-refundable deposits, airline or hotel penalties, permits and other
            third-party costs may reduce the refundable amount.
          </p>
          <h2 className="mt-8 font-display text-xl font-bold text-navy">Refund Processing</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Approved refunds are returned to the original payment method where possible. Processing
            time depends on the payment provider and supplier. The responsible business will provide
            the applicable refund status and record.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="btn-primary rounded-xl px-5 py-3 text-sm font-bold">Contact Us</Link>
            <Link to="/terms-of-service" className="btn-outline rounded-xl px-5 py-3 text-sm font-bold">Terms of Service</Link>
          </div>
        </article>
      </section>
    </div>
  );
}
