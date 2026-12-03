import { LOYALTY } from "./constants";

/**
 * How many points a user can redeem for a given order total.
 * Matches backend: Math.min(pointsToRedeem, userPoints, Math.floor(total * 0.30))
 *
 * @param {number} cartTotal     - order total AFTER coupon discount
 * @param {number} userPoints    - user's current loyalty balance
 * @param {number} wantToRedeem  - points user wants to redeem (slider value)
 * @returns {number} actual points that will be redeemed
 */
export const calcMaxRedeemable = (cartTotal, userPoints) => {
  const capByTotal = Math.floor(cartTotal * LOYALTY.MAX_REDEEM_PERCENT);
  return Math.min(userPoints, capByTotal);
};

/**
 * Rupee value of a given number of points.
 * 1 point = ₹1
 */
export const pointsToRupees = (points) => points * LOYALTY.REDEEM_RATE;

/**
 * How many points will be earned for an order total.
 * Matches backend: Math.floor(totalAmount / 10)
 */
export const calcPointsEarned = (totalAmount) =>
  Math.floor(totalAmount / LOYALTY.EARN_RATE);
