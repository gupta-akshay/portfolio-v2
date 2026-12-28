/**
 * Splits display type so each letter lifts under the pointer (see
 * styles/pointer.scss). Assistive tech must read the word, not the letters:
 * the heading around this needs an `aria-label`.
 */
export default function Letters({ children }: { children: string }) {
  return (
    <span className='letters' aria-hidden='true'>
      {Array.from(children, (letter, i) =>
        letter === ' ' ? ' ' : <b key={i}>{letter}</b>
      )}
    </span>
  );
}
