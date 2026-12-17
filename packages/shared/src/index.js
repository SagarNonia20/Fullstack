export const storeConfig = {
  name: "CartNest",
  currency: "INR",
  locale: "en-IN",
  timezone: "Asia/Kolkata",
  supportEmail: "help@cartnest.local",
  supportPhone: "1800-123-456",
};

export function formatINR(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}
