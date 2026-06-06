import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import ProductDetailContent from '../components/ProductDetailContent';
import QuantityStepper from '../components/QuantityStepper';
import { formatPrice } from '../utils/formatPrice';
import { useCart } from '../context/CartContext';
import { useSiteData } from '../context/SiteDataContext';
import { getProductImages } from '../utils/productImages';
import { mediaUrl } from '../utils/mediaUrl';
import { findProductBySlug } from '../utils/productSlug';

const SUGGESTED_COUNT = 4;

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products, loading } = useSiteData();
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [cartQty, setCartQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState('');

  const product = findProductBySlug(products, slug);
  const images = product ? getProductImages(product) : [];

  useEffect(() => {
    setActiveImage(0);
  }, [slug]);

  const suggestedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.category === product.category && String(p.id) !== String(product.id),
    );
    const otherCategories = products.filter(
      (p) => p.category !== product.category && String(p.id) !== String(product.id),
    );
    return [...sameCategory, ...otherCategories].slice(0, SUGGESTED_COUNT);
  }, [products, product]);

  if (loading) {
    return (
      <div className="page">
        <div className="container section">
          <p className="empty-state">Loading product…</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <div className="container section">
          <p className="empty-state">Product not found.</p>
          <Link to="/products" className="btn btn-primary">
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const previewSrc = mediaUrl(images[activeImage] || images[0]);

  return (
    <div className="page product-detail-page">
      <div className="container product-detail-breadcrumb">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <section className="section product-detail-main">
        <div className="container product-detail-grid">
          <div className="product-gallery">
            <div className="product-gallery-preview">
              {previewSrc ? (
                <img src={previewSrc} alt={product.name} key={previewSrc} />
              ) : (
                <div className="product-gallery-placeholder" />
              )}
            </div>

            {images.length > 0 && (
              <div className="product-gallery-thumbs-wrap">
                <p className="product-gallery-thumbs-label">
                  {images.length > 1 ? `${images.length} photos` : 'Product photo'}
                </p>
                <div className="product-gallery-thumbs" role="tablist" aria-label="Product images">
                  {images.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      role="tab"
                      aria-selected={activeImage === index}
                      aria-label={`View image ${index + 1}`}
                      className={`product-gallery-thumb${activeImage === index ? ' is-active' : ''}`}
                      onClick={() => setActiveImage(index)}
                    >
                      <img src={mediaUrl(src)} alt="" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="product-detail-info">
            <span className="eyebrow">{product.category}</span>
            <h1>{product.name}</h1>
            {product.badge && <span className="product-detail-badge">{product.badge}</span>}
            <p className="product-detail-price">{formatPrice(product.price)}</p>
            <div className="product-detail-cart-row">
              <label className="product-detail-qty">
                Quantity
                <QuantityStepper value={cartQty} onChange={setCartQty} />
              </label>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  addItem(product.id, cartQty);
                  setAddedMsg(`${cartQty} added to cart`);
                  window.setTimeout(() => setAddedMsg(''), 2500);
                }}
              >
                Add to cart
              </button>
            </div>
            {addedMsg && <p className="product-detail-added" role="status">{addedMsg}</p>}
            <div className="product-detail-actions">
              <Link to="/cart" className="btn btn-outline">
                View cart
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailContent product={product} />

      {suggestedProducts.length > 0 && (
        <section className="section section-alt product-more-section">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Recommended</span>
              <h2>You may like this</h2>
              <p>Hand-picked items related to {product.name}.</p>
            </div>
            <div className="products-grid">
              {suggestedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
