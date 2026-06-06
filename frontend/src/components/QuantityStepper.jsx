const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  ariaLabel = 'Quantity',
}) {
  const qty = clamp(Number(value) || min, min, max);

  function update(next) {
    onChange(clamp(next, min, max));
  }

  return (
    <div className="qty-stepper" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className="qty-stepper-btn"
        onClick={() => update(qty - 1)}
        disabled={qty <= min}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        className="qty-stepper-input"
        min={min}
        max={max}
        value={qty}
        onChange={(e) => update(Number(e.target.value) || min)}
        aria-label={ariaLabel}
      />
      <button
        type="button"
        className="qty-stepper-btn"
        onClick={() => update(qty + 1)}
        disabled={qty >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
