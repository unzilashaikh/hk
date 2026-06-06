function textBlocks(text) {
  return String(text || '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function DetailSection({ title, text, asList = false }) {
  const blocks = textBlocks(text);
  if (!blocks.length) return null;

  return (
    <section className="product-detail-block">
      <h2>{title}</h2>
      {asList ? (
        <ul className="product-detail-list">
          {blocks.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <div className="product-detail-prose">
          {blocks.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProductDetailContent({ product }) {
  const hasContent =
    product.description?.trim() || product.ingredients?.trim() || product.usage?.trim();

  if (!hasContent) return null;

  return (
    <section className="section product-detail-content">
      <div className="container">
        <div className="product-detail-content-inner">
          <DetailSection title="Description" text={product.description} />
          <DetailSection title="Ingredients" text={product.ingredients} asList />
          <DetailSection title="How to use" text={product.usage} />
        </div>
      </div>
    </section>
  );
}
