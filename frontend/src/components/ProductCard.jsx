import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';
import { useCart } from '../context/CartContext';
import { getProductThumb } from '../utils/productImages';
import { mediaUrl } from '../utils/mediaUrl';
import { productPath } from '../utils/productSlug';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const thumb = mediaUrl(getProductThumb(product));

  function handleAddToCart(e) {
    e.preventDefault();
    addItem(product.id, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  return (
    <article className="product-card">
      <Link to={productPath(product)} className="product-card-visual">
        {thumb ? (
          <img src={thumb} alt={product.name} className="product-card-img" loading="lazy" />
        ) : (
          <span className="product-card-leaf" aria-hidden="true" />
        )}
        {product.badge && <span className="product-badge">{product.badge}</span>}
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h3>
          <Link to={productPath(product)}>{product.name}</Link>
        </h3>
        <p>{product.description}</p>
        <div className="product-card-footer">
          <strong>{formatPrice(product.price)}</strong>
          <div className="product-card-actions">
            <button
              type="button"
              className={`btn btn-outline btn-sm${added ? ' is-added' : ''}`}
              onClick={handleAddToCart}
            >
              {added ? 'Added ✓' : 'Add to cart'}
            </button>
            <Link to={productPath(product)} className="btn btn-primary btn-sm">
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
