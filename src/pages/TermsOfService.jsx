import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import Seo from "../components/Seo";

const LAST_UPDATED = "December 22, 2026";

const SECTIONS = [
  { id: "introduction", title: "1. Introduction and Applicability" },
  { id: "scope", title: "2. Scope of Services" },
  { id: "platform", title: "3. Website and Mobile Application" },
  { id: "quotations", title: "4. Quotations and Package Pricing" },
  { id: "confirmation", title: "5. Booking Confirmation" },
  { id: "payments", title: "6. Payment Terms" },
  { id: "foreign-exchange", title: "7. International Tour Payments and Foreign Exchange" },
  { id: "taxes", title: "8. Taxes and Statutory Charges" },
  { id: "inclusions", title: "9. Package Inclusions and Exclusions" },
  { id: "group-tours", title: "10. Group Tour Conditions" },
  { id: "customised", title: "11. Customised and Premium Holidays" },
  { id: "accommodation", title: "12. Accommodation and Room Allocation" },
  { id: "transport", title: "13. Transportation and Sightseeing" },
  { id: "documents", title: "14. Passports, Visas and Travel Documentation" },
  { id: "responsibilities", title: "15. Traveller Responsibilities" },
  { id: "insurance", title: "16. Travel Insurance" },
  { id: "changes", title: "17. Itinerary Changes and Unforeseen Circumstances" },
  { id: "cancellations", title: "18. Cancellation, Modification and Refunds" },
  { id: "third-party", title: "19. Third-Party Travel Services" },
  { id: "ip", title: "20. Intellectual Property" },
  { id: "acceptable-use", title: "21. Acceptable Use of Digital Platforms" },
  { id: "privacy", title: "22. Privacy and Personal Information" },
  { id: "amendments", title: "23. Amendments to Terms" },
  { id: "grievance", title: "24. Grievance Redressal and Dispute Resolution" },
  { id: "contact", title: "25. Official Business and Contact Information" },
];

const CONTENT = {
  introduction: [
    "Welcome to Gantabyaa.",
    "These Terms of Service govern the use of the Gantabyaa website, mobile application and associated travel services.",
    "Gantabyaa is a registered sole proprietorship under the ownership of Dibya Adhikary Chakraborty, bearing GSTIN 19BXKPA2958M1ZY.",
    "Gantabyaa is associated with Cooch Behar Travel, a separately registered travel business under the ownership of Lipika Chakraborty, bearing GSTIN 19AGEPC8638A2ZL.",
    "Both businesses maintain independent legal identities, financial records and taxation registrations. The registered business responsible for providing a particular travel service shall be identified in the relevant quotation, booking confirmation and invoice.",
    "By using our digital platforms or confirming a booking, you agree to the applicable terms governing such use or booking.",
  ],
  scope: [
    "Our travel services may include domestic group tour packages, international group departures, premium and luxury holiday packages, customised individual and family holidays, corporate and incentive travel, educational and institutional tours, accommodation arrangements, transportation and sightseeing arrangements, flight and railway ticketing assistance, visa and travel documentation assistance, and other associated travel services.",
    "The availability and inclusions of each service shall be determined by the respective tour programme or official quotation.",
  ],
  platform: [
    "The Gantabyaa digital platform enables customers to explore destinations, browse tour packages, review departure schedules and submit travel enquiries.",
    "Submitting an enquiry, creating an account or requesting a quotation does not constitute a confirmed booking or guarantee the availability of any travel service.",
    "All bookings remain subject to availability, applicable pricing, payment requirements and written confirmation from the responsible business.",
  ],
  quotations: [
    "Travel quotations are prepared based on prevailing availability and applicable rates at the time of issuance.",
    "Prices may vary depending on airline and railway fares, accommodation availability, travel dates and seasonal demand, transportation requirements, foreign currency exchange rates, supplier charges, government taxes and levies, visa and documentation requirements, and changes requested by the customer.",
    "Unless specifically stated otherwise, a quotation does not guarantee the reservation of flights, hotels or other travel services. The validity period, payment requirements and applicable pricing conditions shall be communicated in the respective quotation.",
    "Any permitted changes to confirmed prices shall be communicated with their reasons and applicable contractual basis.",
  ],
  confirmation: [
    "A booking shall be considered confirmed upon acceptance of the applicable quotation and booking conditions, submission of necessary traveller information, receipt of the required booking payment, and issuance of written confirmation by the responsible business.",
    "Booking confirmations and relevant travel documents may be communicated through email, WhatsApp, the mobile application or other authorised written communication channels.",
    "Customers are advised to verify all traveller names, travel dates, accommodation details and package inclusions upon receiving their booking confirmation.",
  ],
  payments: [
    "The applicable payment schedule shall be specified in the individual tour programme, quotation or booking confirmation.",
    "Payments may include an initial enrollment or booking payment, advance payment towards flight, railway or accommodation reservations, subsequent instalments, international land package payments, final outstanding balance, and applicable taxes and statutory charges.",
    "Customers must complete payments within communicated deadlines. Failure to complete payments within the agreed schedule may result in cancellation or release of reserved services, subject to applicable booking conditions and cancellation policy.",
    "Payments must be made only through authorised payment methods and official bank account details communicated by the responsible registered business. Customers are advised to retain payment acknowledgements and receipts.",
  ],
  "foreign-exchange": [
    "International tour packages may be priced in Indian Rupees (INR), United States Dollars (USD) or other applicable foreign currencies, depending on the tour programme.",
    "Where a package contains both INR and foreign currency components, the respective payment amounts and deadlines shall be communicated separately.",
    "Foreign currency payments and conversions shall be handled in accordance with applicable foreign exchange regulations and the exchange-rate mechanism disclosed in the booking conditions.",
    "Any exchange-rate adjustments, remittance charges or other applicable costs shall be communicated to the customer.",
  ],
  taxes: [
    "Goods and Services Tax (GST), Tax Collected at Source (TCS), government levies and other statutory charges may apply depending on the nature of travel services and prevailing regulations.",
    "Applicable taxes and statutory charges shall be disclosed in the quotation, booking documentation or invoice.",
    "Customers should refer to the relevant booking documents to determine which taxes and charges are included in the package price and which are payable separately.",
  ],
  inclusions: [
    "Each tour package shall be governed by its respective itinerary, quotation and stated inclusions and exclusions.",
    "Depending on the selected package, services may include accommodation, meals, transportation, sightseeing, travel assistance and other specified arrangements.",
    "Services not expressly included in the confirmed package may attract additional charges.",
    "Personal expenses, optional sightseeing, porter charges, additional meals, entry fees, adventure activities, insurance, visa charges and other expenses shall be payable separately where identified as exclusions.",
  ],
  "group-tours": [
    "Fixed departure group tours operate according to the published or confirmed itinerary and group arrangements.",
    "Participants are expected to follow the communicated travel schedule, reporting times, meal arrangements and instructions provided by authorised tour representatives.",
    "Certain departures may be subject to a minimum number of participants, where this condition has been disclosed at the time of booking.",
    "If a departure cannot operate as planned, the responsible business shall communicate available alternatives, rescheduling arrangements or applicable refund options.",
    "Owner-accompanied departures shall be provided where expressly mentioned in the respective tour programme.",
  ],
  customised: [
    "Customised holidays are prepared according to individual customer requirements.",
    "Accommodation, transportation, sightseeing arrangements, meal plans and other services shall be governed by the confirmed itinerary and quotation.",
    "Requests for changes after booking confirmation may result in revised pricing, additional charges or cancellation fees imposed by relevant suppliers.",
    "Such changes shall remain subject to availability and customer approval.",
  ],
  accommodation: [
    "Accommodation shall be arranged according to the category and sharing arrangement specified in the confirmed package.",
    "Room availability, bedding configurations, hotel check-in and check-out timings remain subject to the respective hotel's operational policies.",
    "Special requests, including specific room locations, early check-in, late check-out, connecting rooms and additional bedding, are subject to availability and may attract additional charges.",
    "Where an accommodation change becomes necessary, reasonable efforts shall be made to provide a suitable alternative of comparable standard.",
  ],
  transport: [
    "Transportation services shall be provided according to the confirmed itinerary and vehicle arrangements.",
    "Sightseeing schedules may be affected by weather conditions, traffic restrictions, road closures, maintenance activities, local regulations and government instructions.",
    "Where necessary, sightseeing sequences may be rearranged in the interest of operational efficiency and traveller safety.",
    "Optional activities and services outside the confirmed itinerary may be undertaken at the customer's own expense.",
  ],
  documents: [
    "Travellers are responsible for possessing valid travel documents and providing accurate information required for their journey.",
    "Depending on the destination, this may include valid passports, visas and immigration documentation, government-issued identification, entry permits, health-related documentation and other documents required by relevant authorities.",
    "Where visa or documentation assistance forms part of the package, reasonable assistance shall be provided. However, approval or rejection of visas, immigration clearance and entry permissions remains under the authority of the relevant government agencies.",
    "Visa issuance or assistance does not guarantee entry into a destination.",
  ],
  responsibilities: [
    "Travellers are expected to provide accurate personal and travel information, complete payments within applicable deadlines, arrive at designated meeting points on time, carry valid travel documents, follow applicable local laws and regulations, respect fellow travellers and local communities, inform the business of relevant special assistance requirements before departure, and follow reasonable safety and operational instructions.",
    "Customers are responsible for safeguarding their personal belongings and travel documents throughout the journey.",
  ],
  insurance: [
    "Customers are strongly encouraged to obtain suitable travel insurance covering relevant travel risks, including medical emergencies, trip interruptions, baggage loss and cancellations.",
    "Travel insurance shall be considered included only where expressly mentioned in the confirmed package.",
    "Insurance coverage, exclusions and claim settlements shall be governed by the respective insurance provider's policy conditions.",
  ],
  changes: [
    "Travel arrangements may occasionally be affected by circumstances beyond reasonable control, including adverse weather, natural disasters, flight or railway disruptions, political disturbances, strikes and transport restrictions, government advisories and regulations, airport/border/road closures, public health emergencies and other unforeseen operational circumstances.",
    "In such situations, the responsible business shall make reasonable efforts to communicate changes and arrange suitable alternatives wherever possible.",
    "Material changes, additional expenditure, rescheduling and refund arrangements shall be handled in accordance with applicable booking conditions, supplier policies and applicable law.",
  ],
  cancellations: [
    "Customer-initiated cancellation and modification requests must be communicated through authorised written channels.",
    "Applicable cancellation charges and refund eligibility shall be determined by the cancellation date, confirmed package-specific cancellation conditions, services already reserved or provided, relevant supplier cancellation charges and applicable legal requirements.",
    "The detailed Cancellation and Refund Policy shall be read together with these Terms of Service.",
    "Customers are advised to review applicable cancellation conditions before making any booking payment.",
  ],
  "third-party": [
    "Travel packages may involve independent service providers, including airlines, hotels, transport operators, destination management companies, guides and other suppliers.",
    "Such services may be governed by additional supplier-specific terms and operational policies, which shall be communicated where relevant.",
    "The responsible business shall exercise reasonable care in arranging contracted travel services and provide appropriate assistance in addressing supplier-related issues.",
    "Nothing in these Terms excludes liability that cannot legally be excluded or limits the customer's statutory rights.",
  ],
  ip: [
    "Content published through our website and mobile application, including brand names, logos, original photographs, tour descriptions, brochures, graphics and software, is owned by or appropriately licensed to the respective business.",
    "Unauthorised commercial reproduction, modification, redistribution or misuse of protected content is prohibited.",
  ],
  "acceptable-use": [
    "Users must not misuse the Gantabyaa website or mobile application.",
    "Prohibited activities include providing fraudulent or misleading information, attempting unauthorised access to user accounts or systems, interfering with platform functionality, misusing customer information, uploading malicious or unlawful content, and impersonating other individuals or business representatives.",
    "Appropriate measures may be taken against misuse, subject to applicable laws and customer rights.",
  ],
  privacy: [
    "The collection, processing and protection of personal information shall be governed by our Privacy Policy.",
    "Users are encouraged to review the Privacy Policy to understand how their information is collected, used and protected.",
  ],
  amendments: [
    "These Terms of Service may be updated periodically to reflect changes in business operations, technology, services or applicable legal requirements.",
    "Updated terms shall be published on the official website.",
    "Changes shall not retrospectively alter the agreed commercial conditions of previously confirmed bookings unless permitted by law or agreed with the customer.",
  ],
  grievance: [
    "Customers may raise concerns relating to bookings, travel services, payments or cancellations through the official contact details of the responsible business.",
    "We endeavour to address customer grievances fairly and within applicable regulatory timelines.",
    "These Terms shall be governed by the applicable laws of India.",
    "Nothing in these Terms restricts customers from exercising statutory rights or approaching an appropriate court, consumer commission or competent authority.",
  ],
  contact: [
    "GANTABYAA — Legal Name: Dibya Adhikary Chakraborty; GSTIN: 19BXKPA2958M1ZY; Business Constitution: Sole Proprietorship; Registered Office: [Insert registered office address as per GST certificate.]; Email: info@gantabyaa.com; Website: https://gantabyaa.com.",
    "COOCH BEHAR TRAVEL — Legal Name: Lipika Chakraborty; GSTIN: 19AGEPC8638A2ZL; Business Constitution: Sole Proprietorship; Registered Office: Holding No. 97/15106, Yubraj Hotel Building, Stall 18, B.S. Road, Ward No. 20, Cooch Behar, West Bengal – 736101, India; Email: coochbehartravels2014@gmail.com; Phone & WhatsApp: +91 9932204885.",
  ],
};

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-slate-100 py-6 last:border-0">
      <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 sm:text-xl">{title}</h2>
      <div className="mt-3 space-y-3 text-[13px] leading-6 text-slate-600">{children}</div>
    </section>
  );
}

export default function TermsOfService() {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

  return (
    <div className="bg-slate-50">
      <Seo title="Terms of Service | Gantabyaa" description="Read Gantabyaa's terms governing travel bookings, payments, itineraries, cancellations, third-party services and responsible business identities." path="/terms-of-service" robots="index,follow" />
      <section className="border-b border-navy-light bg-navy px-4 pb-10 pt-16 text-white sm:px-6 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-accent-300">Legal Information</p>
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl text-white">Terms of <span className="text-primary-300">Service</span></h1>
          <p className="mt-3 text-xs text-white/50">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-12">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[220px_1fr]">
          <nav className="hidden lg:block">
            <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">On this page</p>
              <ul className="space-y-1">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} onClick={() => setActiveSection(section.id)} className={`block rounded-md px-2 py-1.5 text-xs font-medium transition ${activeSection === section.id ? "bg-amber-50 text-amber-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>{section.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <details className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"><FileText size={14} /> Jump to a section</summary>
            <ul className="mt-3 space-y-1">{SECTIONS.map((section) => <li key={section.id}><a href={`#${section.id}`} className="block px-1 py-1 text-xs text-slate-600 hover:text-amber-600">{section.title}</a></li>)}</ul>
          </details>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-2 shadow-sm sm:px-8">
            {SECTIONS.map((section) => (
              <Section key={section.id} id={section.id} title={section.title}>
                {CONTENT[section.id].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </Section>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-5xl items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-xs text-slate-500">Gantabyaa — Explore. Identify. Reinvent.</p>
          <Link to="/privacy-policy" className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:underline">Read our Privacy Policy <ArrowRight size={13} /></Link>
        </div>
      </section>
    </div>
  );
}
