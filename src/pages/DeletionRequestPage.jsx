import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Database,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import Seo from "../components/Seo";
import { deleteAccount, deleteAccountData, requestOtp } from "../api";
import { useTravel } from "../contexts/TravelContext";

const CONFIG = {
  account: {
    eyebrow: "Account privacy",
    title: "Delete your account",
    subtitle: "Permanently remove your Gantabyaa account and associated app data.",
    icon: Trash2,
    accent: "rose",
    action: "Delete account",
    confirmTitle: "Delete account permanently?",
    confirmText: "This action cannot be undone. We will send a verification code before your account is removed.",
    notice: "Legal, financial or security records may be retained where required by law.",
    items: [
      "Your account and login access",
      "Profile, trips, documents and enquiries",
      "Wishlist, reviews and travel points",
    ],
  },
  data: {
    eyebrow: "Personal data privacy",
    title: "Delete account data",
    subtitle: "Clear personal app data while keeping your Gantabyaa account active.",
    icon: Database,
    accent: "blue",
    action: "Delete account data",
    confirmTitle: "Delete your account data?",
    confirmText: "We will send a verification code before personal app data is cleared.",
    notice: "Your email or mobile number remains associated with the account for future sign-in.",
    items: [
      "Profile picture, address and emergency contact",
      "Wishlist, reviews, documents and travel points",
      "Enquiry details and linked visitor telemetry",
    ],
  },
};

export default function DeletionRequestPage({ mode = "account" }) {
  const { user, handleLogout } = useTravel();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deliveryTarget, setDeliveryTarget] = useState("");
  const config = CONFIG[mode] || CONFIG.account;
  const Icon = config.icon;
  const isAccountDeletion = mode === "account";
  const identifier = user?.mobile || user?.email || "";
  const accent = config.accent;

  const sendOtp = async () => {
    if (!identifier) {
      setError("No mobile number or email is available for verification.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await requestOtp(
        identifier,
        isAccountDeletion ? "DELETE_ACCOUNT" : "DELETE_ACCOUNT_DATA",
      );
      setDeliveryTarget(response?.data?.delivery_identifier || identifier);
      setConfirmOpen(false);
      setOtp("");
      setOtpOpen(true);
    } catch (err) {
      setError(err.message || "Could not send the verification code.");
    } finally {
      setSending(false);
    }
  };

  const submitDeletion = async (event) => {
    event.preventDefault();
    if (!otp.trim() || !identifier || deleting) return;
    setDeleting(true);
    setError("");
    try {
      if (isAccountDeletion) {
        await deleteAccount({ identifier, otp: otp.trim(), purpose: "DELETE_ACCOUNT" });
      } else {
        await deleteAccountData({
          identifier,
          otp: otp.trim(),
          purpose: "DELETE_ACCOUNT_DATA",
        });
      }
      await handleLogout(true);
    } catch (err) {
      setError(err.message || "Could not verify the code. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const closeOtp = () => {
    if (!deleting) {
      setOtpOpen(false);
      setOtp("");
      setError("");
    }
  };

  return (
    <>
      <Seo
        title={isAccountDeletion ? "Delete Account | Gantabyaa" : "Delete Account Data | Gantabyaa"}
        description={
          isAccountDeletion
            ? "Permanently delete your Gantabyaa account."
            : "Delete personal Gantabyaa account data while keeping your account active."
        }
        path={isAccountDeletion ? "/account-deletion" : "/account-data-deletion"}
        robots="noindex,nofollow"
      />

      <main className="min-h-screen bg-[#f7f9fc]">
        <section className="relative overflow-hidden bg-navy px-4 pb-28 pt-12 text-white sm:px-6 sm:pb-32 lg:px-12">
          <div className="absolute -right-32 -top-48 h-[430px] w-[430px] rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-52 left-1/4 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.07]" style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }} />

          <div className="relative mx-auto max-w-6xl">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 text-sm font-bold text-white/70 transition hover:text-white"
            >
              <ArrowLeft size={17} />
              Back to profile
            </Link>

            <div className="mt-10 max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.17em] text-primary-200">
                <ShieldCheck size={14} />
                {config.eyebrow}
              </div>
              <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {config.title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                {config.subtitle}
              </p>
            </div>
          </div>
        </section>

        <div className="relative mx-auto -mt-20 max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-24px_rgba(15,35,55,.28)]">
              <div className={`h-1.5 ${accent === "rose" ? "bg-gradient-to-r from-rose-500 to-orange-400" : "bg-gradient-to-r from-blue-500 to-cyan-400"}`} />
              <div className="p-6 sm:p-9">
                <div className="flex items-start gap-4">
                  <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${
                    accent === "rose" ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"
                  }`}>
                    <Icon size={27} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Review before continuing</p>
                    <h2 className="mt-1 text-xl font-black text-navy sm:text-2xl">What will be removed</h2>
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {config.items.map((item, index) => (
                    <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                      <div className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black ${
                        accent === "rose" ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                      }`}>
                        {index + 1}
                      </div>
                      <p className="mt-3 text-sm font-bold leading-5 text-slate-700">{item}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <AlertTriangle size={21} className="mt-0.5 shrink-0 text-amber-600" />
                  <div>
                    <p className="text-sm font-black text-amber-950">Important information</p>
                    <p className="mt-1 text-sm leading-6 text-amber-900/80">{config.notice}</p>
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setConfirmOpen(true);
                  }}
                  className={`mt-8 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl sm:w-auto ${
                    accent === "rose"
                      ? "bg-rose-600 shadow-rose-200 hover:bg-rose-700"
                      : "bg-blue-600 shadow-blue-200 hover:bg-blue-700"
                  }`}
                >
                  <Icon size={18} />
                  {config.action}
                </button>
              </div>
            </section>

            <aside className="space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-26px_rgba(15,35,55,.35)]">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <LockKeyhole size={22} />
                </div>
                <h2 className="mt-4 text-lg font-black text-navy">Secure verification</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  We verify your identity with a one-time code before processing this request.
                </p>
                <div className="mt-5 space-y-3">
                  {["Registered contact verification", "One-time secure code", "Request processed only after confirmation"].map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm font-semibold text-slate-600">
                      <CheckCircle2 size={17} className="shrink-0 text-emerald-500" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-navy p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-200">Need help?</p>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  If you cannot access your registered email or mobile number, contact the Gantabyaa support team.
                </p>
                <Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-black text-primary-200 hover:text-white">
                  Contact support <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {confirmOpen && (
        <div
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deletion-confirm-title"
        >
          <div className="modal-panel w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className={`h-1.5 ${accent === "rose" ? "bg-rose-500" : "bg-blue-500"}`} />
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${
                  accent === "rose" ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"
                }`}>
                  <Icon size={23} />
                </div>
                <button
                  type="button"
                  onClick={() => !sending && setConfirmOpen(false)}
                  aria-label="Close"
                  className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>
              <h2 id="deletion-confirm-title" className="mt-5 text-2xl font-black text-navy">
                {config.confirmTitle}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{config.confirmText}</p>

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  disabled={sending}
                  className="h-12 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={sending}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-black text-white disabled:opacity-60 ${
                    accent === "rose" ? "bg-rose-600 hover:bg-rose-700" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {sending ? <LoaderCircle size={18} className="animate-spin" /> : <Mail size={18} />}
                  {sending ? "Sending code…" : "Send verification code"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {otpOpen && (
        <div
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 p-4 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deletion-otp-title"
        >
          <form onSubmit={submitDeletion} className="modal-panel w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className={`h-1.5 ${accent === "rose" ? "bg-rose-500" : "bg-blue-500"}`} />
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={23} />
                </div>
                <button
                  type="button"
                  onClick={closeOtp}
                  aria-label="Close"
                  className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <h2 id="deletion-otp-title" className="mt-5 text-2xl font-black text-navy">Verify your request</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Enter the 6-digit code sent to <strong className="break-all text-navy">{deliveryTarget || identifier}</strong>.
              </p>

              <label htmlFor="deletion-otp" className="mt-6 block text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Verification code
              </label>
              <input
                id="deletion-otp"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                required
                placeholder="000000"
                className="mt-2 h-14 w-full rounded-xl border border-slate-300 px-4 text-center text-xl font-black tracking-[0.35em] text-navy outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
              />

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeOtp}
                  disabled={deleting}
                  className="h-12 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!otp.trim() || deleting}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-black text-white disabled:opacity-60 ${
                    accent === "rose" ? "bg-rose-600 hover:bg-rose-700" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {deleting ? <LoaderCircle size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                  {deleting ? "Processing…" : "Confirm & continue"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
