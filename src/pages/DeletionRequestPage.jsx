import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Database, LoaderCircle, Trash2, X } from "lucide-react";
import Seo from "../components/Seo";
import { deleteAccount, deleteAccountData, requestOtp } from "../api";
import { useTravel } from "../contexts/TravelContext";

export default function DeletionRequestPage({ mode = "account" }) {
  const { user, handleLogout } = useTravel();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deliveryTarget, setDeliveryTarget] = useState("");
  const isAccountDeletion = mode === "account";
  const identifier = user?.mobile || user?.email || "";

  const sendOtp = async () => {
    if (!identifier) {
      setError("No mobile number or email is available for verification.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await requestOtp(identifier, isAccountDeletion ? "DELETE_ACCOUNT" : "DELETE_ACCOUNT_DATA");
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
    setSuccess("");
    try {
      if (isAccountDeletion) {
        await deleteAccount({ identifier, otp: otp.trim(), purpose: "DELETE_ACCOUNT" });
      } else {
        await deleteAccountData({ identifier, otp: otp.trim(), purpose: "DELETE_ACCOUNT_DATA" });
      }
      setSuccess(isAccountDeletion
        ? "Your account and associated app data have been removed."
        : "Your personal app data has been cleared. Your account remains active.");
      setOtpOpen(false);
      await handleLogout(true);
    } catch (err) {
      setError(err.message || "Could not verify the code. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Seo
        title={isAccountDeletion ? "Delete Account | Gantabyaa" : "Delete Account Data | Gantabyaa"}
        description={isAccountDeletion ? "Permanently delete your Gantabyaa account." : "Delete personal Gantabyaa account data while keeping your account active."}
        path={isAccountDeletion ? "/account-deletion" : "/account-data-deletion"}
        robots="noindex,nofollow"
      />
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-primary">
            <ArrowLeft size={16} /> Back to profile
          </Link>

          <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
            <div className={`p-6 sm:p-8 ${isAccountDeletion ? "bg-rose-50" : "bg-blue-50"}`}>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${isAccountDeletion ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"}`}>
                {isAccountDeletion ? <Trash2 size={24} /> : <Database size={24} />}
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Privacy controls</p>
              <h1 className="mt-2 font-display text-3xl font-black text-navy">
                {isAccountDeletion ? "Delete your account" : "Delete account data"}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                {isAccountDeletion
                  ? "Permanently deactivate your Gantabyaa account and remove associated app data."
                  : "Clear personal profile and app data while keeping your account active."}
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="text-base font-black text-navy">What will be removed</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                {(isAccountDeletion
                  ? ["Your account and login access", "Profile, trips, documents and enquiries", "Wishlist, reviews and travel points"]
                  : ["Profile picture, address and emergency contact", "Wishlist, reviews, documents and travel points", "Enquiry details and linked visitor telemetry"]
                ).map(item => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <AlertTriangle size={19} className="shrink-0" />
                <p>
                  {isAccountDeletion
                    ? "This cannot be undone. Legal, financial or security records may be retained where required."
                    : "Your email or mobile number remains associated with the account so it can still be used for sign-in."}
                </p>
              </div>

              {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}
              {success && <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{success}</p>}

              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl bg-rose-600 px-5 text-sm font-black text-white hover:bg-rose-700"
              >
                {isAccountDeletion ? "Delete account" : "Delete account data"}
              </button>
            </div>
          </section>
        </div>
      </main>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-dark/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-navy">{isAccountDeletion ? "Delete account permanently?" : "Delete account data?"}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {isAccountDeletion
                    ? "A verification code will be sent to your registered email or mobile number."
                    : "A verification code will be sent before personal account data is cleared."}
                </p>
              </div>
              <button type="button" onClick={() => !sending && setConfirmOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={sending} className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-700">Cancel</button>
              <button type="button" onClick={sendOtp} disabled={sending} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-rose-600 text-sm font-black text-white disabled:opacity-60">
                {sending ? <LoaderCircle size={18} className="animate-spin" /> : "Continue"}
              </button>
            </div>
          </div>
        </div>
      )}

      {otpOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-dark/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <form onSubmit={submitDeletion} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-navy">Verify deletion</h2>
                <p className="mt-2 text-sm text-slate-600">Enter the verification code sent to <strong>{deliveryTarget || identifier}</strong>.</p>
              </div>
              <button type="button" onClick={() => !deleting && setOtpOpen(false)} aria-label="Close"><X size={20} /></button>
            </div>
            <input
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              inputMode="numeric"
              maxLength={6}
              autoFocus
              placeholder="6-digit code"
              className="mt-5 h-12 w-full rounded-xl border border-slate-300 px-4 text-center text-lg font-bold tracking-[0.25em] text-navy"
            />
            {error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">{error}</p>}
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setOtpOpen(false)} disabled={deleting} className="h-11 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-700">Cancel</button>
              <button type="submit" disabled={!otp.trim() || deleting} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-rose-600 text-sm font-black text-white disabled:opacity-60">
                {deleting ? <LoaderCircle size={18} className="animate-spin" /> : "Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
