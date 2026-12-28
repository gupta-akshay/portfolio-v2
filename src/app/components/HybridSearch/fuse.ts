// Fourteen made-up support titles. The rankings below are real: BM25 with
// Lucene's defaults over the standard analyzer, and cosine distance between
// sentence embeddings from Apple's NaturalLanguage framework, each cut to ten,
// the default `rank_window_size`. Equal scores keep this order.
export const TITLES = [
  'AADSTS50011: reply URL mismatch',
  'AADSTS50105: user has no app access',
  'Users are sent back to login',
  'Set up single sign-on with SAML',
  'Reset a forgotten password',
  'SSO redirect fails on a new domain',
  'Sign in is blocked by cookies',
  'Change the email on an account',
  'Cannot sign in: account is locked',
  'Add a redirect to the landing page',
  'Export the user activity report',
  'Rotate the SAML signing certificate',
  'Turn on two-factor authentication',
  'Remove a user from a team',
];

export interface Search {
  text: string;
  /** The title a person typing this wants. */
  answer: number;
  bm25: number[];
  knn: number[];
}

export const SEARCHES: Search[] = [
  {
    text: 'see what people did in the app',
    answer: 10,
    bm25: [1, 6, 8, 10, 11, 7, 9],
    knn: [9, 10, 7, 13, 6, 2, 12, 0, 1, 3],
  },
  {
    text: 'login fails with AADSTS50011',
    answer: 0,
    bm25: [0, 2, 3, 5],
    knn: [5, 1, 8, 4, 0, 6, 3, 12, 11, 13],
  },
  {
    text: 'I forgot my login details',
    answer: 4,
    bm25: [2],
    knn: [4, 7, 1, 5, 0, 8, 13, 11, 12, 6],
  },
];

export const RANK_CONSTANTS = [1, 10, 60];

/** Slider steps either side of the middle, where both weights are 1. */
export const STEPS = 9;

/** BM25 and kNN weights. Leaning towards one list turns the other one down. */
export const weightsAt = (lean: number) => [
  1 - Math.max(0, lean) / 10,
  1 + Math.min(0, lean) / 10,
];

export interface Hit {
  doc: number;
  /** What each list adds to the score, in the order the lists were given. */
  parts: number[];
  score: number;
}

/**
 * Weighted Reciprocal Rank Fusion as Elasticsearch computes it. It adds 32-bit
 * floats, and rounding settles some near-ties, so this rounds the same way.
 */
export function fuse(
  lists: number[][],
  weights: number[],
  rankConstant: number
): Hit[] {
  return [...new Set(lists.flat())]
    .map((doc) => {
      const parts = lists.map((list, i) => {
        const index = list.indexOf(doc);
        return index < 0
          ? 0
          : Math.fround(
              Math.fround(weights[i]!) *
                Math.fround(1 / (rankConstant + index + 1))
            );
      });
      const score = parts.reduce((sum, part) => Math.fround(sum + part), 0);
      return { doc, parts, score };
    })
    .sort((a, b) => b.score - a.score || a.doc - b.doc);
}
