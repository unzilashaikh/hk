import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client';
import { getCategoryNames } from '../../data/categoryHelpers';
import { useSiteData } from '../../context/SiteDataContext';
import AdminPageShell from './AdminPageShell';

export default function ProductsAdmin() {
  const { products, categories, refresh } = useSiteData();
  const location = useLocation();
  const categoryOptions = getCategoryNames(categories);
  const [list, setList] = useState([]);
  const [catFilter, setCatFilter] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');

  useEffect(() => {
    setList(products);
  }, [products]);

  useEffect(() => {
    if (location.state?.success) {
      setSuccess(location.state.success);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const displayed =
    catFilter === 'All' ? list : list.filter((p) => p.category === catFilter);

  async function remove(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await api.adminDeleteProduct(id);
      await refresh();
      setSuccess('Product deleted');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AdminPageShell title="Products">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <div className="admin-actions admin-actions-bar">
          <Link to="/admin/products/new" className="admin-btn admin-btn-primary">
            + Add product
          </Link>
          <label className="admin-filter-label">
            Filter category
            <select
              className="admin-select-inline"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="All">All</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Category</th>
                <th>Price</th>
                <th>Badge</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>
                    <code className="admin-slug-code">{p.slug || p.id}</code>
                  </td>
                  <td>{p.category}</td>
                  <td>Rs. {Number(p.price).toLocaleString('en-PK')}</td>
                  <td>{p.badge || '—'}</td>
                  <td>
                    <div className="admin-actions">
                      <Link
                        to={`/admin/products/${p.id}/edit`}
                        className="admin-btn admin-btn-ghost admin-btn-sm"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => remove(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPageShell>
  );
}
