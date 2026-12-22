import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Seo from "../components/Seo";

const LAST_UPDATED = "December 22, 2026";

const SECTIONS = [
  { id: "intro", title: "1. Introduction" },
  { id: "collect", title: "2. Information We Collect" },
  { id: "collection", title: "3. How We Collect Information" },
  { id: "use", title: "4. How We Use Your Information" },
  { id: "marketing", title: "5. Marketing and Promotional Communications" },
  { id: "cookies", title: "6. Cookies, Analytics and Advertising" },
  { id: "sharing", title: "7. Sharing of Personal Information" },
  { id: "payments", title: "8. Payments and Financial Information" },
  { id: "security", title: "9. Data Security" },
  { id: "retention", title: "10. Data Retention" },
  { id: "deletion", title: "11. Account Deletion and Personal Data Removal" },
  { id: "rights", title: "12. Your Privacy Rights" },
  { id: "children", title: "13. Children's Privacy" },
  { id: "transfers", title: "14. International Travel and Data Transfers" },
  { id: "external", title: "15. External Websites and Third-Party Services" },
  { id: "updates", title: "16. Changes to This Privacy Policy" },
  { id: "contact", title: "17. Privacy Queries and Grievances" },
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-b border-slate-100 py-8 last:border-0 sm:py-10">
      <div className="mb-5 flex items-start gap-3">
        <span className="mt-1 h-6 w-1 shrink-0 rounded-full bg-primary" />
        <h2 className="font-display text-xl font-bold tracking-tight text-navy sm:text-2xl">{title}</h2>
      </div>
      <div className="space-y-4 text-[14px] leading-7 text-slate-600 sm:text-[15px] sm:leading-8">{children}</div>
    </section>
  );
}

function BulletList({ items }) {
  return <ul className="ml-4 list-disc space-y-1.5">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

  return (
    <div className="bg-[#f7f9fc]">
      <Seo
        title="Privacy Policy | Gantabyaa"
        description="Read Gantabyaa's privacy policy covering personal information, travel bookings, marketing, data security, account deletion and privacy rights."
        path="/privacy-policy"
        robots="index,follow"
      />
      <section className="relative overflow-hidden bg-navy px-4 pb-12 pt-14 text-white sm:px-6 sm:pb-16 lg:px-12">
        <div className="absolute -right-24 -top-32 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 left-10 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-primary-200">
              <ShieldCheck size={14} />
              Legal Information
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Privacy <span className="text-primary-300">Policy</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              Learn how Gantabyaa and Coochbehar Travel collect, use, protect and retain personal
              information across our website, mobile application and travel services.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/65">
              <span className="font-semibold text-white/85">Last updated: {LAST_UPDATED}</span>
              <span className="hidden h-3 w-px bg-white/20 sm:block" />
              <span>17 policy sections</span>
              <span className="hidden h-3 w-px bg-white/20 sm:block" />
              <span>Separate business identities</span>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <nav className="hidden lg:block">
            <div className="sticky top-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">On this page</p>
                <p className="mt-1 text-sm font-bold text-navy">Privacy Policy Sections</p>
              </div>
              <ul className="space-y-1 px-3 py-3">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} onClick={() => setActiveSection(section.id)} className={`block rounded-lg px-3 py-2 text-xs font-medium leading-5 transition ${activeSection === section.id ? "bg-primary-50 text-primary" : "text-slate-500 hover:bg-slate-50 hover:text-navy"}`}>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <details className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy"><ShieldCheck size={14} className="text-primary" /> Jump to a section</summary>
            <ul className="mt-4 grid gap-1 sm:grid-cols-2">
              {SECTIONS.map((section) => <li key={section.id}><a href={`#${section.id}`} className="block rounded-lg px-3 py-2 text-xs leading-5 text-slate-600 hover:bg-primary-50 hover:text-primary">{section.title}</a></li>)}
            </ul>
          </details>

          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="border-b border-slate-100 bg-gradient-to-r from-primary-50 to-white px-5 py-5 sm:px-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Policy Overview</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This policy applies to Gantabyaa's website and mobile application and explains when
                Coochbehar Travel may process information for associated travel services.
              </p>
            </div>
            <div className="px-5 sm:px-8">
            <Section id="intro" title="1. Introduction">
              <p>Gantabyaa respects your privacy and is committed to protecting your personal information.</p>
              <p>This Privacy Policy explains how we collect, use, process, store, share and protect personal information when you access the Gantabyaa website, mobile application or associated travel services.</p>
              <p>Gantabyaa is a registered sole proprietorship under the ownership of Dibya Adhikary Chakraborty, bearing GSTIN 19BXKPA2958M1ZY.</p>
              <p>Gantabyaa is associated with Cooch Behar Travel, a separately registered travel business under the ownership of Lipika Chakraborty, bearing GSTIN 19AGEPC8638A2ZL.</p>
              <p>Both businesses maintain independent legal identities and taxation records. Personal information may be processed by the respective business responsible for providing the requested travel services.</p>
            </Section>

            <Section id="collect" title="2. Information We Collect">
              <p>Depending on the services you use, we may collect the following categories of information:</p>
              <h3 className="font-semibold text-slate-800">Personal and Contact Information</h3>
              <BulletList items={["Full name.", "Mobile and WhatsApp number.", "Email address.", "Residential or correspondence address, where required."]} />
              <h3 className="font-semibold text-slate-800">Account Information</h3>
              <BulletList items={["Registered mobile number.", "Account and profile information.", "Authentication and login-related information.", "Information necessary for mobile number verification through One-Time Passwords (OTP)."]} />
              <h3 className="font-semibold text-slate-800">Travel Information</h3>
              <BulletList items={["Preferred destinations.", "Proposed travel dates.", "Number of travellers.", "Accommodation preferences.", "Travel budget.", "Tour enquiries and booking history.", "Special travel requirements voluntarily communicated to us."]} />
              <h3 className="font-semibold text-slate-800">Booking and Identification Information</h3>
              <p>Where necessary to fulfil confirmed travel arrangements, we may request passport details, government-issued identification documents, visa-related information, traveller names, ages and nationality, and information required by airlines, hotels and other authorised travel service providers. Such information will be collected only where relevant to the requested travel services.</p>
              <h3 className="font-semibold text-slate-800">Technical and Usage Information</h3>
              <p>Our digital platforms may collect technical information necessary for security, functionality and performance improvement, including IP address, device and browser information, application version, pages and tour packages viewed, referral sources, website and application interactions, and diagnostic and error information.</p>
            </Section>

            <Section id="collection" title="3. How We Collect Information">
              <p>We may receive personal information through website and mobile application registration, OTP-based account authentication, tour enquiry and customised travel forms, WhatsApp, email and telephone communications, social media advertising and enquiry forms, offline enquiries and booking procedures, and information provided by customers during confirmed travel arrangements.</p>
              <p>We may also receive relevant information from authorised travel partners and service providers involved in fulfilling your travel requirements.</p>
            </Section>

            <Section id="use" title="4. How We Use Your Information">
              <BulletList items={["Creating and managing your user account.", "Verifying your identity and contact information.", "Responding to travel enquiries.", "Preparing personalised itineraries and quotations.", "Processing and managing bookings.", "Maintaining booking and customer service records.", "Communicating booking confirmations and travel updates.", "Coordinating travel arrangements with relevant suppliers.", "Personalising travel recommendations.", "Improving website and application functionality.", "Measuring marketing and advertising performance.", "Preventing fraudulent activities and unauthorised access.", "Meeting applicable legal, accounting and regulatory obligations."]} />
              <p>Where required, we will obtain your consent before processing personal information for specific purposes.</p>
            </Section>

            <Section id="marketing" title="5. Marketing and Promotional Communications">
              <p>With your consent, we may contact you through WhatsApp, email, SMS, telephone or mobile application push notifications.</p>
              <p>Promotional communications may include upcoming tour departures, destination recommendations, special offers, travel announcements and other relevant travel-related updates.</p>
              <p>You may withdraw your consent at any time by using the applicable unsubscribe option, requesting removal from our promotional communications list or contacting us directly. Withdrawal will not affect essential communications relating to existing enquiries, confirmed bookings or ongoing travel arrangements.</p>
            </Section>

            <Section id="cookies" title="6. Cookies, Analytics and Advertising">
              <p>Our website and mobile application may use cookies and similar technologies to support functionality, improve user experience, maintain login sessions and understand how visitors interact with our platforms.</p>
              <p>Analytics and advertising measurement technologies may help us evaluate website and application visits, destination and tour package interest, advertising campaign performance, customer enquiry sources and application registrations and interactions.</p>
              <p>The use of optional advertising and tracking technologies will be subject to applicable privacy requirements and consent mechanisms. Users may manage applicable cookie preferences, device permissions and notification settings through their browser, application or device settings.</p>
            </Section>

            <Section id="sharing" title="7. Sharing of Personal Information">
              <p>We may share information with relevant third parties when necessary to deliver requested services or operate our digital platforms:</p>
              <BulletList items={["Airlines and transportation providers.", "Hotels and accommodation providers.", "Destination management companies.", "Local tour operators and guides.", "Visa and travel documentation service providers.", "Technology, hosting and authentication service providers.", "Authorised communication and customer support platforms.", "Analytics and advertising service providers, where applicable.", "Government and regulatory authorities, where legally required."]} />
              <p>Gantabyaa and Cooch Behar Travel may share relevant customer information for authorised travel enquiries, booking coordination and customer support, subject to applicable privacy requirements. We do not sell personal information to third parties.</p>
            </Section>

            <Section id="payments" title="8. Payments and Financial Information">
              <p>Where payments are made for travel services, relevant transaction information may be maintained for booking confirmation, accounting, payment reconciliation and regulatory purposes.</p>
              <p>Customers should make payments only through authorised payment methods communicated by the responsible registered business.</p>
              <p>We do not request banking passwords, card PINs or payment authentication OTPs. Where third-party payment services are used, their respective privacy and security policies may also apply.</p>
            </Section>

            <Section id="security" title="9. Data Security">
              <p>We adopt reasonable technical and organisational measures to protect personal information against unauthorised access, misuse, disclosure, alteration and loss.</p>
              <p>These measures are intended to include appropriate access controls, secure communication, restricted administrative permissions and periodic security reviews. Access is limited to authorised personnel and service providers where necessary for legitimate business purposes.</p>
              <p>Although we endeavour to protect your information, no internet-based platform or electronic storage system can guarantee absolute security.</p>
            </Section>

            <Section id="retention" title="10. Data Retention">
              <p>Personal information is retained only for as long as necessary to fulfil the purposes for which it was collected, provide requested services and meet applicable legal obligations.</p>
              <p>Different categories of information may be retained for different periods, depending on operational, accounting, security and regulatory requirements. Information no longer required will be securely deleted or anonymised.</p>
              <p>Certain booking records, financial transactions and legally required documents may be retained after an account deletion request where a legitimate or statutory requirement exists.</p>
            </Section>

            <Section id="deletion" title="11. Account Deletion and Personal Data Removal">
              <p>Users registered on the Gantabyaa mobile application may request permanent deletion of their account and associated personal information.</p>
              <p>Account deletion requests may be initiated through the account deletion option within the Gantabyaa mobile application, the dedicated account deletion request page on the Gantabyaa website, or email communication to our official privacy contact.</p>
              <p>We may undertake appropriate identity verification before processing a deletion request. Upon successful processing, the account and associated personal information will be deleted, except for information that must be retained for applicable legal, financial, security or legitimate dispute-resolution purposes.</p>
            </Section>

            <Section id="rights" title="12. Your Privacy Rights">
              <p>Subject to applicable laws, you may request to access personal information held about you, correct inaccurate information, request deletion of eligible personal information, withdraw consent to applicable processing, opt out of promotional communications or raise concerns regarding the handling of your personal information.</p>
              <p>Requests may be submitted through our official contact channels. We may verify your identity before fulfilling requests involving access to or deletion of personal information.</p>
            </Section>

            <Section id="children" title="13. Children's Privacy">
              <p>Our account registration and independent booking services are intended for individuals aged 18 years or above.</p>
              <p>Information relating to children may be collected where necessary for family holidays, educational tours or other authorised travel arrangements, through parents, legal guardians or appropriately authorised representatives.</p>
              <p>We do not knowingly collect children's personal information for unrelated promotional or advertising purposes.</p>
            </Section>

            <Section id="transfers" title="14. International Travel and Data Transfers">
              <p>As part of international travel arrangements, relevant traveller information may need to be shared with airlines, hotels, destination management companies, immigration authorities and other authorised service providers outside India.</p>
              <p>Such information will be shared where necessary for the requested travel services and handled in accordance with applicable privacy and data protection requirements.</p>
            </Section>

            <Section id="external" title="15. External Websites and Third-Party Services">
              <p>Our website and mobile application may contain links to external websites, communication platforms and third-party services.</p>
              <p>External platforms operate under their own privacy policies and terms of service. Users are encouraged to review these policies before sharing personal information with such services.</p>
            </Section>

            <Section id="updates" title="16. Changes to This Privacy Policy">
              <p>We may update this Privacy Policy from time to time to reflect changes in our services, technologies, business practices or applicable legal requirements.</p>
              <p>The revised policy will be published on our official website, along with its updated revision date. Where required, we will provide additional notice or request consent for material changes.</p>
            </Section>

            <Section id="contact" title="17. Privacy Queries and Grievances">
              <p>If you have questions, concerns or requests regarding personal information, privacy rights or account deletion, please contact the relevant business.</p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-800">GANTABYAA</h3>
                <p>Legal Name: Dibya Adhikary Chakraborty<br />GSTIN: 19BXKPA2958M1ZY<br />Email: <a href="mailto:info@gantabyaa.com" className="font-semibold text-amber-600 hover:underline">info@gantabyaa.com</a><br />Website: <a href="https://gantabyaa.com" className="font-semibold text-amber-600 hover:underline">https://gantabyaa.com</a></p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-800">COOCH BEHAR TRAVEL</h3>
                <p>Legal Name: Lipika Chakraborty<br />GSTIN: 19AGEPC8638A2ZL<br />Registered Office: Holding No. 97/15106, Yubraj Hotel Building, Stall 18, B.S. Road, Ward No. 20, Cooch Behar, West Bengal – 736101, India.<br />Email: <a href="mailto:coochbehartravels2014@gmail.com" className="font-semibold text-amber-600 hover:underline">coochbehartravels2014@gmail.com</a><br />Phone: <a href="tel:+919932204885" className="font-semibold text-amber-600 hover:underline">+91 9932204885</a></p>
              </div>
              <p>We endeavour to address privacy-related requests in accordance with applicable legal requirements.</p>
            </Section>
            </div>
          </article>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm font-semibold text-navy">Gantabyaa — Explore. Identify. Reinvent.</p>
          <Link to="/terms-of-service" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">Read our Terms of Service <ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
