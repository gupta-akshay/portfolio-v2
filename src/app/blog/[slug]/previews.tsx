import { fuse, SEARCHES, TITLES } from '@/app/components/HybridSearch/fuse';
import { simulate } from '@/app/components/JobQueue/simulate';
import type { OgCard } from '@/lib/og';

// Link previews for posts with an interactive figure: the card shows the figure
// itself, drawn from the same logic. Satori needs `display: flex` on every
// element with more than one child, and knows no CSS classes.

const LANE = { width: 960, height: 44 };

function jobQueue(): Preview {
  const workers = 4;
  const { segments, end } = simulate('none', workers);
  const runs = segments.filter(({ kind }) => kind === 'run');
  const repeats = runs.filter(({ repeat }) => repeat).length;

  return {
    title: 'Break this PostgreSQL job queue',
    subtitle: `Without a lock, ${repeats} of ${runs.length} runs repeat a job. Those are red.`,
    figure: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {Array.from({ length: workers }, (_, worker) => (
          <div
            key={worker}
            style={{ display: 'flex', alignItems: 'center', gap: 24 }}
          >
            <div style={{ width: 24, fontSize: 26, color: '#ffffff' }}>
              {'ABCD'[worker]}
            </div>
            <div style={{ display: 'flex', position: 'relative', ...LANE }}>
              {segments
                .filter((segment) => segment.worker === worker)
                .map(({ kind, job, from, to, repeat }) => (
                  <div
                    key={`${kind}-${from}`}
                    style={{
                      position: 'absolute',
                      left: (from / end) * LANE.width,
                      width: ((to - from) / end) * LANE.width,
                      height: LANE.height,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background:
                        kind === 'claim'
                          ? '#fbbf24'
                          : repeat
                            ? '#ef4444'
                            : '#ffffff',
                      color: '#000000',
                      fontSize: 26,
                    }}
                  >
                    {kind === 'run' ? job : ''}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    ),
  };
}

const COLUMN = 288;
const ROWS = 5;
const PLACES = ['1st', '2nd', '3rd', '4th', '5th'];

function hybridSearch(): Preview {
  const { answer, bm25, knn } = SEARCHES[0]!;
  const lists = [
    { sign: '', name: 'BM25', color: '#fbbf24', docs: bm25 },
    { sign: '+', name: 'kNN', color: '#8b5cf6', docs: knn },
    {
      sign: '=',
      name: 'Fused',
      color: '#ffffff',
      docs: fuse([bm25, knn], [1, 1], 60).map(({ doc }) => doc),
    },
  ];

  return {
    title: 'Merge two search rankings',
    subtitle: 'Neither list puts the right answer first. Together they do.',
    figure: (
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {lists.map(({ sign, name, color, docs }) => (
          <div key={name} style={{ display: 'flex', alignItems: 'center' }}>
            {sign && (
              <div
                style={{
                  width: 72,
                  display: 'flex',
                  justifyContent: 'center',
                  fontSize: 48,
                  color: '#ffffff',
                }}
              >
                {sign}
              </div>
            )}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: COLUMN,
                gap: 8,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingBottom: 6,
                  borderBottom: `5px solid ${color}`,
                  fontSize: 26,
                  color: '#ffffff',
                }}
              >
                <div>{name}</div>
                <div>{PLACES[docs.indexOf(answer)]}</div>
              </div>
              {docs.slice(0, ROWS).map((doc) => (
                <div
                  key={doc}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    width:
                      doc === answer
                        ? COLUMN
                        : (TITLES[doc]!.length / 36) * COLUMN,
                    height: doc === answer ? 36 : 22,
                    paddingLeft: 12,
                    background:
                      doc === answer ? '#ffffff' : 'rgba(255, 255, 255, 0.22)',
                    color: '#000000',
                    fontSize: 22,
                  }}
                >
                  {doc === answer ? 'Right answer' : ''}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    ),
  };
}

type Preview = Required<Pick<OgCard, 'title' | 'subtitle' | 'figure'>>;

export const previews: Partial<Record<string, Preview>> = {
  'postgresql-skip-locked-job-queue-workers': jobQueue(),
  'elasticsearch-hybrid-search-bm25-knn-rrf': hybridSearch(),
};
