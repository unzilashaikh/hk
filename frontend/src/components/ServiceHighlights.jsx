const HIGHLIGHTS = [
  {
    id: 'delivery',
    title: 'Nationwide delivery',
    text: 'Herbal orders delivered across Pakistan with care.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 6h11v8H3V6zm12 2h2.5L20 11v3h-5v-5zm-1 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm12-6h2v3h-2v-3z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'support',
    title: 'Order support',
    text: 'Call or WhatsApp us Mon – Sat, 9am – 6pm.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2a10 10 0 0 0-3.16 19.49L12 22l3.16-.51A10 10 0 1 0 12 2zm0 4a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 12 6zm2 10H10v-1.5h1.25V12H10v-1.5h4V15H13.75v1.5H14z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'cod',
    title: 'Cash on delivery',
    text: 'Place your order online and pay when it arrives.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 1a5 5 0 0 0-5 5v2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 7V6a3 3 0 1 1 6 0v2H9zm3 4.5a1.5 1.5 0 0 1 0 3 1.5 1.5 0 0 1 0-3z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'quality',
    title: 'Herbal quality',
    text: 'Pure ingredients with lab-checked herbal standards.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2l7 4v6c0 5-3.5 9.2-7 10-3.5-.8-7-5-7-10V6l7-4zm-1 11.2 5.3-5.3-1.4-1.4L11 10.4 8.1 7.5 6.7 8.9 11 13.2z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

export default function ServiceHighlights() {
  return (
    <section className="service-highlights" aria-label="Store benefits">
      <div className="container service-highlights-grid">
        {HIGHLIGHTS.map((item) => (
          <article key={item.id} className="service-highlight">
            <div className="service-highlight-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
