export default function CoochbeharTravelLogo({ compact = false, className = "" }) {
  return (
    <img
      src="/coochbehar-travel-logo.png"
      alt="Coochbehar Travel"
      className={`${compact ? "h-12" : "h-20 sm:h-24"} w-auto max-w-full object-contain ${className}`}
    />
  );
}
