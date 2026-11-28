// Verdict + discount math for DealSleuth. Same stated rule as the
// deal-verification skill: >=50% Blockbuster, >=40% Strong deal,
// >=20% Good deal, >=10% Routine sale, <10% Weak deal, sale>=usual Not a deal.
export function discountPct(price, was) {
  if (typeof price !== 'number' || typeof was !== 'number' || !Number.isFinite(price) || !Number.isFinite(was) || was <= 0) return NaN;
  return Math.round(((was - price) / was) * 1000) / 10;
}

export function verdict(price, was) {
  const d = discountPct(price, was);
  if (Number.isNaN(d) || d <= 0) return 'Not a deal';
  if (d >= 50) return 'Blockbuster';
  if (d >= 40) return 'Strong deal';
  if (d >= 20) return 'Good deal';
  if (d >= 10) return 'Routine sale';
  return 'Weak deal';
}

export const BADGE_CLASS = {
  Blockbuster: 'b-blockbuster',
  'Strong deal': 'b-strong',
  'Good deal': 'b-good',
  'Routine sale': 'b-routine',
  'Weak deal': 'b-weak',
  'Not a deal': 'b-notdeal',
};

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}
