import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';
import { useCart } from '../context/CartContext';
import { useSiteData } from '../context/SiteDataContext';
import { getProductThumb } from '../utils/productImages';
import { mediaUrl } from '../utils/mediaUrl';
import { productPath } from '../utils/productSlug';
import CartCheckoutForm from '../components/CartCheckoutForm';
import QuantityStepper from '../components/QuantityStepper';

export default function Cart() {
  const { items, setQuantity, removeItem, itemCount } = useCart();
  const { products } = useSiteData();

  const lines = items
    .map((item) => {
      const product = products.find((p) => String(p.id) === String(item.productId));
      if (!product) return null;
      const qty = Math.max(1, Number(item.quantity) || 1);
      return { product, quantity: qty, lineTotal: product.price * qty };
    })
    .filter(Boolean);

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  return (
    <div className="page cart-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Your bag</span>
          <h1>Shopping cart</h1>
          <p>
            {itemCount > 0
              ? `${itemCount} item${itemCount !== 1 ? 's' : ''} ready for checkout`
              : 'Add herbal products from our catalog'}
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {lines.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty.</p>
              <Link to="/products" className="btn btn-primary">
                Browse products
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <ul className="cart-list">
                {lines.map(({ product, quantity, lineTotal }) => (
                  <li key={product.id} className="cart-item">
                    <Link to={productPath(product)} className="cart-item-img">
                      <img
                        src={mediaUrl(getProductThumb(product))}
                        alt={product.name}
                      />
                    </Link>
                    <div className="cart-item-body">
                      <Link to={productPath(product)} className="cart-item-name">
                        {product.name}
                      </Link>
                      <span className="cart-item-category">{product.category}</span>
                      <div className="cart-item-controls">
                        <div className="cart-qty-label">
                          <span>Qty</span>
                          <QuantityStepper
                            value={quantity}
                            onChange={(qty) => setQuantity(product.id, qty)}
                            ariaLabel={`Quantity for ${product.name}`}
                          />
                        </div>
                        <button
                          type="button"
                          className="cart-item-remove"
                          onClick={() => removeItem(product.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-price">
                      <strong>{formatPrice(lineTotal)}</strong>
                      <small>{formatPrice(product.price)} each</small>
                    </div>
                  </li>
                ))}
              </ul>

              <aside className="cart-summary">
                <h2>Summary</h2>
                <div className="cart-summary-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <p className="cart-summary-note">Shipping confirmed on call · Cash on delivery</p>
                <Link to="/products" className="btn btn-outline cart-continue-btn">
                  Continue shopping
                </Link>
              </aside>

              <div className="cart-checkout-panel">
                <CartCheckoutForm lines={lines} subtotal={subtotal} />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
