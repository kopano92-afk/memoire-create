export default function Questions({ items, name = "q" }) {
  return (
    <div className="mc-qa">
      {items.map(({ q, a }) => (
        <details key={q} name={name}>
          <summary>{q}<svg width="22" height="22" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M11 1v20M1 11h20" /></svg></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
