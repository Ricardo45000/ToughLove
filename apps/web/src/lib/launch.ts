/**
 * Launch date shown on the website. Until both stores have this release date
 * set (App Store Connect pre-order / Play pre-registration), the site shows
 * only the date. Flip `storeDateSet` once they do: the site then also counts
 * the days. Never a countdown to the second (docs/decisions.md).
 */
export const LAUNCH = {
  date: '2027-02-15',
  storeDateSet: false,
} as const;
