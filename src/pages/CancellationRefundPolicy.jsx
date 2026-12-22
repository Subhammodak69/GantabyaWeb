import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RefreshCcw } from "lucide-react";
import Seo from "../components/Seo";

const LAST_UPDATED = "December 22, 2026";

const SECTIONS = [
  { id: "intro", title: "1. Introduction" },
  { id: "applicability", title: "2. Applicability" },
  { id: "requests", title: "3. Cancellation Requests" },
  { id: "fixed", title: "4. Cancellation of Fixed Departure Tours" },
  { id: "customised", title: "5. Cancellation of Customised Holidays" },
  { id: "international", title: "6. International Tour Cancellations" },
  { id: "non-refundable", title: "7. Non-Refundable Components" },
  { id: "modifications", title: "8. Booking Modifications and Rescheduling" },
  { id: "partial", title: "9. Partial Cancellation and Reduction in Group Size" },
  { id: "payments", title: "10. Failure to Complete Scheduled Payments" },
  { id: "no-show", title: "11. No-Show and Voluntary Curtailment" },
  { id: "visa", title: "12. Visa Rejection and Documentation Issues" },
  { id: "operator", title: "13. Cancellation by the Tour Operator" },
  { id: "force-majeure", title: "14. Force Majeure and Unforeseen Circumstances" },
  { id: "calculation", title: "15. Refund Calculation" },
  { id: "processing", title: "16. Refund Processing" },
  { id: "tax", title: "17. GST, TCS and Foreign Currency Adjustments" },
  { id: "package", title: "18. Package-Specific Cancellation Conditions" },
  { id: "amendments", title: "19. Policy Amendments" },
  { id: "assistance", title: "20. Cancellation and Refund Assistance" },
];

const CONTENT = {
  intro: ["At Gantabyaa, we understand that travel plans may occasionally change due to personal circumstances or unforeseen events.", "This Cancellation and Refund Policy outlines the procedures, conditions and responsibilities applicable to cancellations, booking modifications and refund requests relating to travel services offered through Gantabyaa and its associated travel business, Cooch Behar Travel.", "Both businesses operate as independently registered proprietorships. The responsible business for each booking shall be identified in the relevant quotation, booking confirmation and invoice."],
  applicability: ["This policy applies to domestic group tour packages, international group departures, customised domestic and international holidays, premium and luxury travel arrangements, corporate and incentive tours, educational and institutional tours, accommodation and transportation bookings, flight and railway reservations arranged as part of travel services, and other associated travel arrangements.", "Individual packages may have specific cancellation conditions depending on their nature and supplier commitments. Customers are advised to review these conditions before confirming bookings."],
  requests: ["All cancellation requests must be submitted through authorised written communication channels, including official email, WhatsApp or designated customer service channels.", "The request should include the customer name, booking reference where available, tour name and departure date, names of travellers being cancelled, and reason for cancellation where relevant.", "The date of receipt of a valid cancellation request shall determine the applicable cancellation charges. The responsible business shall acknowledge the request and communicate applicable cancellation and refund conditions."],
  fixed: ["Domestic and international fixed departure tours involve advance arrangements, including accommodation, transportation, tickets, sightseeing and other travel services.", "Cancellation charges may vary according to the number of days remaining before the scheduled departure.", "The applicable cancellation schedule shall be communicated in the tour brochure, quotation or booking confirmation before booking is finalised. Refund calculations shall be based on the agreed schedule, payments received, supplier charges and relevant legal requirements."],
  customised: ["Customised holidays involve reservations made according to individual customer requirements.", "Cancellation conditions may differ depending on hotel reservation policies, airline ticket conditions, transportation arrangements, destination management company policies, seasonal demand and peak-period restrictions, and special activities or experience reservations.", "Applicable conditions shall be specified in the quotation or booking confirmation."],
  international: ["International tour packages may involve advance commitments to overseas travel partners, airlines, accommodation providers, visa processing services and other suppliers.", "Refund eligibility may be affected by airline cancellation/rebooking charges, visa processing charges, overseas accommodation and land package charges, international remittance expenses, foreign currency conversion charges and other supplier cancellation charges.", "Only applicable charges disclosed under agreed booking conditions may be deducted, subject to relevant legal requirements. An itemised explanation shall be provided when processing the refund."],
  "non-refundable": ["Certain travel services may be non-refundable or partially refundable depending on their applicable booking conditions.", "These may include non-refundable airline tickets, accommodation reservations, visa application and processing charges, special permits and advance entry reservations, travel insurance premiums subject to insurer conditions, advance payments for restricted/non-refundable supplier services, and other expressly identified non-refundable services.", "Such charges shall be considered in refund calculations without duplicating cancellation deductions for the same expense."],
  modifications: ["Customers may request changes to confirmed bookings, including travel dates, destination or itinerary, accommodation, number of travellers, room-sharing arrangements and transportation or sightseeing services.", "Modification requests remain subject to availability and supplier conditions. Additional costs shall be communicated before revised arrangements are confirmed.", "Where modifications cannot be accommodated, original booking conditions continue unless the parties agree otherwise."],
  partial: ["Where one or more travellers cancel participation in a confirmed booking, the pricing of remaining travellers may be affected.", "Changes in room-sharing arrangements, vehicle-sharing costs, group-size commitments or supplier pricing conditions may result in revised package pricing.", "Any applicable revision shall be communicated to remaining travellers in accordance with the original booking terms."],
  payments: ["Customers are required to make payments according to the agreed booking schedule.", "Failure to complete payments within communicated deadlines may result in release or cancellation of reserved services.", "Where reasonably practicable, the customer shall be notified before cancellation. Any refund or cancellation charges arising from non-payment shall be governed by applicable booking conditions."],
  "no-show": ["Failure to arrive at the designated departure point or utilise confirmed travel services may result in cancellation charges according to agreed booking and supplier conditions.", "Travellers who voluntarily discontinue a tour or choose not to utilise included services may not be eligible for refunds on non-recoverable components.", "Any unused amounts recoverable from suppliers shall be considered according to booking conditions. Additional expenses arising from voluntary changes or early departures shall ordinarily be borne by the traveller unless required by law or agreed in writing."],
  visa: ["Visa approvals, immigration clearance and entry permissions are determined by the relevant government authorities.", "Where a customer cancels due to visa rejection, delays or incomplete documentation, applicable booking cancellation conditions may apply.", "Recoverable amounts shall be assessed after lawful and applicable visa processing, airline and supplier costs. Where a documentation issue arises from an error attributable to the responsible business, the matter shall be reviewed accordingly without restricting statutory remedies."],
  operator: ["In exceptional circumstances, a scheduled departure may be cancelled or rescheduled due to operational difficulties, insufficient participation where a minimum group requirement was disclosed, supplier disruptions or unavoidable circumstances.", "Affected customers shall be informed as soon as reasonably practicable.", "Options may include an alternative departure date, comparable package, rescheduling or full/partial refund as applicable under booking conditions and law.", "Alternative packages or travel credits shall be offered for consideration and shall not be imposed instead of an entitled refund. Where cancellation is attributable to the responsible business, eligible refunds and obligations shall be addressed in accordance with agreed terms and consumer protection requirements."],
  "force-majeure": ["Travel arrangements may be affected by natural disasters, adverse weather, government restrictions and advisories, flight or railway disruptions, political disturbances, border closures, public health emergencies, road closures, transport restrictions and other unforeseen events.", "Reasonable efforts shall be made to provide alternatives, rescheduling arrangements or recover eligible payments from suppliers.", "Refund eligibility and additional expenses shall be assessed according to affected services, supplier conditions, agreed terms and legal requirements. Unforeseen circumstances do not automatically exclude an entitled refund or remedy."],
  calculation: ["Where eligible for a refund, the refundable amount shall be calculated after considering total payments received, applicable cancellation charges, services already utilised, documented non-recoverable supplier expenses, relevant taxes/statutory adjustments and currency conversion charges.", "Deductions shall be consistent with agreed booking terms and applicable law. Customers shall be informed of the refund amount and basis of deductions."],
  processing: ["Approved refunds shall be processed through the original payment method wherever reasonably possible, or another verified payment method agreed with the customer.", "Processing timelines depend on booking nature, supplier refund procedures and payment providers.", "The responsible business shall communicate the estimated timeline and provide updates where delays occur. Refunds shall be processed within a reasonable period and in accordance with legal requirements.", "Customers may be asked to provide appropriate payment verification information to ensure refunds are issued to the correct recipient."],
  tax: ["Where applicable, GST, TCS, overseas remittance and foreign currency adjustments shall be handled according to prevailing statutory and regulatory requirements.", "Relevant payment adjustments, accounting documentation and refund records shall be communicated by the responsible business.", "Foreign currency refund amounts may be affected by the applicable exchange-rate mechanism and legitimate conversion charges identified in agreed booking conditions."],
  package: ["Individual tour packages may contain separate cancellation schedules and refund conditions.", "These conditions shall be made available before booking confirmation and must be read together with this general policy.", "Where legally permissible, specifically agreed package conditions shall govern the relevant booking. Nothing in this policy overrides mandatory consumer protection requirements or statutory rights."],
  amendments: ["This policy may be updated periodically to reflect changes in business operations, supplier procedures or legal requirements.", "Updated conditions apply prospectively and shall not retrospectively alter agreed cancellation conditions of previously confirmed bookings, except where required by law or agreed with the customer."],
  assistance: ["Customers seeking cancellation, modification or refund assistance should contact the registered business responsible for their booking.", "GANTABYAA — Legal Name: Dibya Adhikary Chakraborty; GSTIN: 19BXKPA2958M1ZY; Email: info@gantabyaa.com; Website: https://gantabyaa.com.", "COOCH BEHAR TRAVEL — Legal Name: Lipika Chakraborty; GSTIN: 19AGEPC8638A2ZL; Registered Office: Holding No. 97/15106, Yubraj Hotel Building, Stall 18, B.S. Road, Ward No. 20, Cooch Behar, West Bengal – 736101, India; Email: coochbehartravels2014@gmail.com; Phone & WhatsApp: +91 9932204885.", "We are committed to handling cancellation and refund requests professionally, transparently and in accordance with applicable booking conditions."],
};

function Section({ id, title, children }) {
  return <section id={id} className="scroll-mt-28 border-b border-slate-100 py-8 last:border-0"><h2 className="font-display text-xl font-bold text-navy sm:text-2xl">{title}</h2><div className="mt-4 space-y-4 text-[14px] leading-7 text-slate-600 sm:text-[15px] sm:leading-8">{children}</div></section>;
}

export default function CancellationRefundPolicy() {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);
  return (
    <div className="bg-[#f7f9fc]">
      <Seo title="Cancellation & Refund Policy | Gantabyaa" description="Read Gantabyaa's cancellation, modification and refund policy for domestic, international, customised and associated travel services." path="/cancellation-refund-policy" robots="index,follow" />
      <section className="relative overflow-hidden bg-navy px-4 pb-12 pt-14 text-white sm:px-6 sm:pb-16 lg:px-12">
        <div className="absolute -right-24 -top-32 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary-200"><RefreshCcw size={14} /> Legal Information</div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Cancellation & <span className="text-primary-300">Refund Policy</span></h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">Procedures, conditions and responsibilities for cancellations, booking modifications and refund requests.</p>
          <p className="mt-6 text-xs font-semibold text-white/65">Last updated: {LAST_UPDATED} · 20 policy sections</p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav className="hidden lg:block">
            <div className="sticky top-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">On this page</p><p className="mt-1 text-sm font-bold text-navy">Cancellation & Refund</p></div>
              <ul className="space-y-1 px-3 py-3">{SECTIONS.map((section) => <li key={section.id}><a href={`#${section.id}`} onClick={() => setActiveSection(section.id)} className={`block rounded-lg px-3 py-2 text-xs font-medium leading-5 transition ${activeSection === section.id ? "bg-primary-50 text-primary" : "text-slate-500 hover:bg-slate-50 hover:text-navy"}`}>{section.title}</a></li>)}</ul>
            </div>
          </nav>
          <details className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy"><RefreshCcw size={14} className="text-primary" /> Jump to a section</summary>
            <ul className="mt-4 grid gap-1 sm:grid-cols-2">{SECTIONS.map((section) => <li key={section.id}><a href={`#${section.id}`} className="block rounded-lg px-3 py-2 text-xs leading-5 text-slate-600 hover:bg-primary-50 hover:text-primary">{section.title}</a></li>)}</ul>
          </details>
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="border-b border-slate-100 bg-gradient-to-r from-primary-50 to-white px-5 py-5 sm:px-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Policy Overview</p><p className="mt-2 text-sm leading-6 text-slate-600">This policy applies to Gantabyaa and Cooch Behar Travel bookings. The responsible business is identified in the quotation, confirmation and invoice.</p></div>
            <div className="px-5 sm:px-8">{SECTIONS.map((section) => <Section key={section.id} id={section.id} title={section.title}>{CONTENT[section.id].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Section>)}</div>
          </article>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm font-semibold text-navy">Need cancellation or refund assistance?</p>
          <Link to="/contact" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">Contact Us <ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
