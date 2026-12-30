import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Image, Eye, EyeOff, Search } from 'lucide-react';
import { adminApi } from '../../utils/api';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import './AdminProducts.css';

const EMPTY_PRODUCT = {
  name: '', description: '', shortDescription: '',
  sellingPrice: '', originalPrice: '', floor: 'ground',
  category: '', subcategory: '', fabric: '', sku: '',
  colors: '', sizes: '', tags: '', stock: '',
  isNewArrival: false, isBestseller: false, isTrending: false,
  isSpecialOffer: false, isFeatured: false, isActive: true,
  occasion: '',
};

function ProductForm({ product, categories, onSave, onCancel }) {
  const [form, setForm] = useState(product || EMPTY_PRODUCT);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.sellingPrice || !form.originalPrice || !form.floor) {
      toast.error('Name, prices, and floor are required.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        sellingPrice: Number(form.sellingPrice),
        originalPrice: Number(form.originalPrice),
        stock: Number(form.stock) || 0,
        colors: typeof form.colors === 'string' ? form.colors.split(',').map(s => s.trim()).filter(Boolean) : form.colors,
        sizes: typeof form.sizes === 'string' ? form.sizes.split(',').map(s => s.trim()).filter(Boolean) : form.sizes,
        tags: typeof form.tags === 'string' ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : form.tags,
        occasion: typeof form.occasion === 'string' ? form.occasion.split(',').map(s => s.trim()).filter(Boolean) : form.occasion,
      };

      let result;
      if (product?._id) {
        result = await adminApi.updateProduct(product._id, payload);
      } else {
        result = await adminApi.createProduct(payload);
      }

      // Upload images if any
      if (images.length > 0) {
        const fd = new FormData();
        images.forEach(img => fd.append('images', img));
        await adminApi.uploadImages(result.product._id, fd);
      }

      toast.success(product?._id ? 'Product updated!' : 'Product created!');
      onSave();
    } catch (err) {
      toast.error(err.message || 'Failed to save product.');
    } finally {
      setLoading(false);
    }
  };

  const floorCategories = categories.filter(c =>
    c.floor === form.floor || c.floor === 'both'
  );
  const selectedCategory = categories.find(c => c._id === form.category);

  return (
    <div className="product-form-wrap">
      <h2 className="form-title">{product?._id ? 'Edit Product' : 'Add New Product'}</h2>
      <form onSubmit={handleSave} className="product-form">

        <div className="form-row">
          <div className="form-field">
            <label>Product Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Product name" required />
          </div>
          <div className="form-field">
            <label>Floor *</label>
            <select value={form.floor} onChange={e => set('floor', e.target.value)} required>
              <option value="ground">Ground Floor – Shri Shakti Vastralaya</option>
              <option value="first">First Floor – Arpit Gupta Parivar Collections</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Category *</label>
            <select value={form.category} onChange={e => set('category', e.target.value)} required>
              <option value="">Select Category</option>
              {floorCategories.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Subcategory</label>
            <select value={form.subcategory} onChange={e => set('subcategory', e.target.value)}>
              <option value="">Select Subcategory</option>
              {selectedCategory?.subcategories?.map(s => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field">
          <label>Short Description</label>
          <input value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} placeholder="Brief product description (shown in listings)" />
        </div>

        <div className="form-field">
          <label>Full Description *</label>
          <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Detailed product description" rows={4} required />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Selling Price (₹) *</label>
            <input type="number" value={form.sellingPrice} onChange={e => set('sellingPrice', e.target.value)} placeholder="0" min="0" required />
          </div>
          <div className="form-field">
            <label>Original / MRP (₹) *</label>
            <input type="number" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} placeholder="0" min="0" required />
          </div>
          <div className="form-field">
            <label>Stock Quantity *</label>
            <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="0" min="0" required />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Fabric</label>
            <input value={form.fabric} onChange={e => set('fabric', e.target.value)} placeholder="e.g. Silk, Cotton" />
          </div>
          <div className="form-field">
            <label>SKU</label>
            <input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="Product SKU (optional)" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Available Colours (comma-separated)</label>
            <input value={typeof form.colors === 'string' ? form.colors : form.colors?.join(', ')} onChange={e => set('colors', e.target.value)} placeholder="Red, Blue, Green" />
          </div>
          <div className="form-field">
            <label>Available Sizes (comma-separated)</label>
            <input value={typeof form.sizes === 'string' ? form.sizes : form.sizes?.join(', ')} onChange={e => set('sizes', e.target.value)} placeholder="S, M, L, XL, XXL" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label>Occasion (comma-separated)</label>
            <input value={typeof form.occasion === 'string' ? form.occasion : form.occasion?.join(', ')} onChange={e => set('occasion', e.target.value)} placeholder="Wedding, Festival, Party" />
          </div>
          <div className="form-field">
            <label>Tags (comma-separated)</label>
            <input value={typeof form.tags === 'string' ? form.tags : form.tags?.join(', ')} onChange={e => set('tags', e.target.value)} placeholder="saree, silk, bridal" />
          </div>
        </div>

        {/* Labels */}
        <div className="form-field">
          <label>Product Labels</label>
          <div className="checkbox-group">
            {[
              ['isNewArrival', 'New Arrival'],
              ['isBestseller', 'Bestseller'],
              ['isTrending', 'Trending'],
              ['isSpecialOffer', 'Special Offer'],
              ['isFeatured', 'Featured'],
              ['isActive', 'Active (Visible to customers)'],
            ].map(([key, label]) => (
              <label key={key} className="checkbox-label">
                <input type="checkbox" checked={!!form[key]} onChange={e => set(key, e.target.checked)} />
                {label}
              </label>
            ))}
          </div>
        </div>

        {/* Image upload */}
        <div className="form-field">
          <label>Product Images</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={e => setImages(Array.from(e.target.files))}
          />
          {images.length > 0 && <p className="form-hint">{images.length} image(s) selected</p>}
          {product?.images?.length > 0 && (
            <div className="existing-images">
              {product.images.map((img, i) => (
                <img key={i} src={img} alt={`Product ${i + 1}`} className="existing-img" />
              ))}
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : (product?._id ? 'Update Product' : 'Create Product')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = list, 'new' = new form, product = edit form
  const [search, setSearch] = useState('');
  const [floorFilter, setFloorFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20, search: search || undefined, floor: floorFilter || undefined };
      const [prodRes, catRes] = await Promise.all([
        adminApi.getProducts(params),
        adminApi.getCategories(),
      ]);
      setProducts(prodRes.products || []);
      setTotal(prodRes.total || 0);
      setCategories(catRes.categories || []);
    } catch (err) {
      toast.error('Could not load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, floorFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this product?')) return;
    try {
      await adminApi.deleteProduct(id);
      toast.success('Product deactivated.');
      fetchProducts();
    } catch (err) {
      toast.error(err.message || 'Failed.');
    }
  };

  const handleToggle = async (product) => {
    try {
      await adminApi.updateProduct(product._id, { isActive: !product.isActive });
      toast.success(`Product ${product.isActive ? 'hidden' : 'shown'}.`);
      fetchProducts();
    } catch (err) {
      toast.error(err.message || 'Failed.');
    }
  };

  if (editing !== null) {
    return (
      <ProductForm
        product={editing === 'new' ? null : editing}
        categories={categories}
        onSave={() => { setEditing(null); fetchProducts(); }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="admin-products">
      <div className="admin-section-header">
        <h2>Products ({total})</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="admin-filters">
        <div className="admin-search">
          <Search size={16} />
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchProducts()}
          />
        </div>
        <select value={floorFilter} onChange={e => { setFloorFilter(e.target.value); setPage(1); }}>
          <option value="">All Floors</option>
          <option value="ground">Ground Floor</option>
          <option value="first">First Floor</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        {loading ? (
          <div className="admin-loading"><div className="spinner" /></div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Floor</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="product-cell">
                      <img src={p.thumbnail || p.images?.[0] || '/placeholder-product.jpg'} alt={p.name} className="product-thumb" />
                      <div>
                        <p className="product-cell-name">{p.name}</p>
                        <p className="product-cell-cat">{p.subcategory || (p.category?.name)}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`floor-tag ${p.floor}`}>
                      {p.floor === 'ground' ? '🏪 Ground' : '🏬 First'}
                    </span>
                  </td>
                  <td>
                    <p>{formatPrice(p.sellingPrice)}</p>
                    {p.discount > 0 && <p className="admin-discount">{p.discount}% off</p>}
                  </td>
                  <td>
                    <span className={`stock-badge ${p.stock === 0 ? 'out' : p.stock <= 5 ? 'low' : 'ok'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${p.isActive ? 'active' : 'inactive'}`}>
                      {p.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="admin-action-btn edit" onClick={() => setEditing(p)} title="Edit">
                        <Edit size={14} />
                      </button>
                      <button className="admin-action-btn toggle" onClick={() => handleToggle(p)} title={p.isActive ? 'Hide' : 'Show'}>
                        {p.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button className="admin-action-btn delete" onClick={() => handleDelete(p._id)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 20 && (
        <div className="admin-pagination">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn btn-secondary btn-sm">← Prev</button>
          <span>Page {page} of {Math.ceil(total / 20)}</span>
          <button disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)} className="btn btn-secondary btn-sm">Next →</button>
        </div>
      )}
    </div>
  );
}
