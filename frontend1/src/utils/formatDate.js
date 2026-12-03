import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

const toDate = (d) => {
  if (!d) return null;
  const parsed = typeof d === "string" ? parseISO(d) : new Date(d);
  return isValid(parsed) ? parsed : null;
};

// "12 Jun 2025"
export const formatDate = (d) => {
  const date = toDate(d);
  return date ? format(date, "dd MMM yyyy") : "—";
};

// "12 Jun 2025, 2:30 PM"
export const formatDateTime = (d) => {
  const date = toDate(d);
  return date ? format(date, "dd MMM yyyy, h:mm a") : "—";
};

// "2 hours ago"
export const timeAgo = (d) => {
  const date = toDate(d);
  return date ? formatDistanceToNow(date, { addSuffix: true }) : "—";
};

// "31 Dec 2025" — for coupon expiry
export const formatExpiry = (d) => {
  const date = toDate(d);
  return date ? format(date, "dd MMM yyyy") : "—";
};

// Check if a date is past
export const isExpired = (d) => {
  const date = toDate(d);
  return date ? date < new Date() : false;
};
