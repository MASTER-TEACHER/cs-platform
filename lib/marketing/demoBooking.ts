/*
 * Where "Book a demo" goes. Set NEXT_PUBLIC_DEMO_BOOKING_URL in Vercel to
 * your Calendly (or similar) link; until then it goes to the contact page.
 */
export const DEMO_BOOKING_URL =
  process.env.NEXT_PUBLIC_DEMO_BOOKING_URL?.trim() || "/contact";

export const DEMO_IS_EXTERNAL = /^https?:\/\//.test(DEMO_BOOKING_URL);
