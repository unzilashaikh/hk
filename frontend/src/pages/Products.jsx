import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { getCategoryName, getCategoryNames } from '../data/categoryHelpers';
import { mediaUrl } from '../utils/mediaUrl';
import { useSiteData } from '../context/SiteDataContext';

export default function Products() {
  const { products, categories, loading } = useSiteData();
  const [mainFilter, setMainFilter] = useState('All');

  const categoryList = getCategoryNames(categories);
  const mainCategories = useMemo(() => ['All', ...categoryList], [categoryList]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (mainFilter !== 'All' && p.category !== mainFilter) return false;
      return true;
    });
  }, [products, mainFilter]);

  const groupedByCategory = useMemo(() => {
    return categoryList.map((catName) => {
      const catMeta = (categories || []).find((c) => getCategoryName(c) === catName);
      return {
        category: catName,
        meta: catMeta,
        items: products.filter((p) => p.category === catName),
      };
    });
  }, [products, categoryList, categories]);

  const showGrouped = mainFilter === 'All';

  return (
    <div className="page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Our catalog</span>
          <h1>{categoryList.length} herbal line{categoryList.length !== 1 ? 's' : ''}</h1>
          <p>
            Select a product to preview images and see more items from the same category below.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          {loading ? (
            <p className="empty-state">Loading products…</p>
          ) : categoryList.length === 0 ? (
            <p className="empty-state">No categories yet. Add them in admin.</p>
          ) : (
            <>
              <div className="filter-bar" role="tablist" aria-label="Product categories">
                {mainCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={mainFilter === cat}
                    className={`filter-chip${mainFilter === cat ? ' active' : ''}`}
                    onClick={() => setMainFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {showGrouped ? (
                <div className="products-by-category">
                  {groupedByCategory.map(({ category, meta, items }) => (
                    <div key={category} className="category-block" id={`cat-${category.replace(/\s+/g, '-')}`}>
                      <div className="category-block-head">
                        {meta?.image && (
                          <img
                            src={mediaUrl(meta.image)}
                            alt=""
                            className="category-block-img"
                          />
                        )}
                        <div>
                          <h2>{category}</h2>
                          <p>
                            {items.length === 0
                              ? 'New products coming soon in this category.'
                              : `${items.length} product${items.length > 1 ? 's' : ''}`}
                          </p>
                        </div>
                      </div>
                      {items.length > 0 ? (
                        <div className="products-grid">
                          {items.map((p) => (
                            <ProductCard key={p.id} product={p} />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="products-grid">
                  {filtered.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}

              {filtered.length === 0 && !showGrouped && (
                <p className="empty-state">No products in this category yet.</p>
              )}

              <p className="products-hint">
                Tip: Click <strong>View details</strong> on any product to see all photos and similar
                items.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
