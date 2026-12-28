'use client';

import { CSSProperties, useLayoutEffect, useRef, useState } from 'react';

import {
  fuse,
  RANK_CONSTANTS,
  SEARCHES,
  STEPS,
  TITLES,
  weightsAt,
  type Hit,
  type Search,
} from './fuse';

import styles from './HybridSearch.module.scss';

const SHOWN = 5;

const ordinals = new Intl.PluralRules('en', { type: 'ordinal' });
const SUFFIX: Record<string, string> = { one: 'st', two: 'nd', few: 'rd' };
const ordinal = (n: number) => `${n}${SUFFIX[ordinals.select(n)] ?? 'th'}`;

const placeIn = (list: number[], doc: number) => {
  const index = list.indexOf(doc);
  return index < 0 ? 'not found' : ordinal(index + 1);
};

/** The first few results, plus the right answer when it sits further down. */
const visible = (docs: number[], answer: number) =>
  docs
    .map((doc, index) => ({ doc, rank: index + 1 }))
    .filter(({ doc, rank }) => rank <= SHOWN || doc === answer);

function explain({ answer, bm25, knn }: Search, hits: Hit[]): string {
  const top = hits[0]!;
  const right = hits.find(({ doc }) => doc === answer)!;

  if (top.doc !== answer) {
    return top.score === right.score
      ? 'It ties with the top result: each leads one list and is missing from the other.'
      : `“${TITLES[top.doc]}” beats it: ${placeIn(bm25, top.doc)} in BM25, ${placeIn(knn, top.doc)} in kNN.`;
  }
  return bm25[0] === answer || knn[0] === answer
    ? 'One list already had it first, and nothing else scores higher.'
    : 'Neither list had it first. Both had it near the top, and that adds up.';
}

function Row({
  doc,
  rank,
  answer,
  children,
}: {
  doc: number;
  rank: number;
  answer: number;
  children?: React.ReactNode;
}) {
  return (
    <div
      role='listitem'
      className={styles.row}
      data-doc={doc}
      data-answer={doc === answer}
    >
      <b>{rank}</b>
      <span>
        {TITLES[doc]}
        {doc === answer && (
          <span className='visually-hidden'> (right answer)</span>
        )}
      </span>
      {children}
    </div>
  );
}

/** Two ranked lists merging into one. Readers can move the weights. */
export default function HybridSearch() {
  const [selected, setSelected] = useState(0);
  const [lean, setLean] = useState(0);
  const [rankConstant, setRankConstant] = useState(60);
  const list = useRef<HTMLDivElement>(null);
  const tops = useRef(new Map<string, number>());

  const weights = weightsAt(lean);
  const results = SEARCHES.map((search) => {
    const hits = fuse([search.bm25, search.knn], weights, rankConstant);
    const place = hits.findIndex(({ doc }) => doc === search.answer) + 1;
    return { search, hits, place };
  });
  const { search, hits, place } = results[selected]!;
  const { answer } = search;
  const first = results.filter((result) => result.place === 1).length;
  const best = hits[0]!.score;

  // Slide each row from where it was. The rows really move in the DOM, so
  // screen readers get the new order, and a CSS transition would not survive it
  useLayoutEffect(() => {
    const before = tops.current;
    tops.current = new Map();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const row of list.current!.children as HTMLCollectionOf<HTMLElement>) {
      const key = `${selected}-${row.dataset.doc}`;
      const from = before.get(key);
      tops.current.set(key, row.offsetTop);
      if (from === undefined || from === row.offsetTop || still) continue;
      row.animate(
        { transform: [`translateY(${from - row.offsetTop}px)`, 'none'] },
        { duration: 220, easing: 'ease-out' }
      );
    }
  }, [selected, lean, rankConstant]);

  return (
    <figure
      className={`slab ${styles.search}`}
      aria-label='Hybrid search ranking'
    >
      <div className={styles.searches} role='group' aria-label='Search'>
        {results.map((result, index) => (
          <button
            key={result.search.text}
            type='button'
            className='chip'
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {result.search.text}
            <b>
              <span className='visually-hidden'>, right answer </span>
              {ordinal(result.place)}
            </b>
          </button>
        ))}
      </div>

      <div className={styles.sources}>
        {(
          [
            ['bm25', 'BM25', 'by words'],
            ['knn', 'kNN', 'by meaning'],
          ] as const
        ).map(([source, name, how]) => (
          <div key={source}>
            <div className={styles.name} data-source={source}>
              <b>{name}</b> {how}
            </div>
            <div role='list' aria-label={`${name} results`}>
              {visible(search[source], answer).map(({ doc, rank }) => (
                <Row key={doc} doc={doc} rank={rank} answer={answer} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.controls}>
        <div className={styles.balance}>
          <span aria-hidden='true'>BM25 ×{weights[0]!.toFixed(1)}</span>
          <input
            type='range'
            min={-STEPS}
            max={STEPS}
            value={lean}
            aria-label='Weight of each list'
            aria-valuetext={`BM25 ${weights[0]!.toFixed(1)}, kNN ${weights[1]!.toFixed(1)}`}
            onChange={(event) => setLean(Number(event.target.value))}
          />
          <span aria-hidden='true'>kNN ×{weights[1]!.toFixed(1)}</span>
        </div>
        <div
          className={styles.constant}
          role='group'
          aria-label='Rank constant'
        >
          <span aria-hidden='true'>rank_constant</span>
          {RANK_CONSTANTS.map((value) => (
            <button
              key={value}
              type='button'
              className='chip'
              aria-pressed={value === rankConstant}
              onClick={() => setRankConstant(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <output className={styles.headline}>
        Right answer first in {first} of {SEARCHES.length} searches.
      </output>
      <output className={styles.reason}>
        It comes {ordinal(place)} here. {explain(search, hits)}
      </output>

      <div className={styles.name}>
        <b>Fused</b> by RRF score
      </div>
      <div
        ref={list}
        className={styles.fused}
        role='list'
        aria-label='Fused results'
      >
        {visible(
          hits.map(({ doc }) => doc),
          answer
        ).map(({ doc, rank }) => {
          const { parts, score } = hits[rank - 1]!;
          return (
            <Row key={doc} doc={doc} rank={rank} answer={answer}>
              <span className={styles.bar} aria-hidden='true'>
                {parts.map((part, index) => (
                  <i
                    key={index}
                    style={{ '--share': part / best } as CSSProperties}
                  />
                ))}
              </span>
              <span className={styles.score}>{score.toFixed(4)}</span>
            </Row>
          );
        })}
      </div>

      <figcaption>
        Made-up titles, real rankings: BM25 at its defaults, and Apple’s
        built-in sentence embeddings for kNN. These searches were picked because
        the lists disagree.
      </figcaption>
    </figure>
  );
}
