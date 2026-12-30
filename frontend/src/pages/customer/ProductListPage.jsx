import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, useParams, Link } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, X, ArrowLeft, Grid, List } from 'lucide-react';
import { products as productsApi, categories as catsApi } from '../../utils/api';
import { useLang } from '../../context/LanguageContext';
import ProductCard from '../../components/product/ProductCard';
import './ProductListPage.css';

const SORT_OPTIONS = [
  { value: 'recommended', labelEn: 'Recommended',       labelHi: 'सुझाया गया' },
  { value: 'newest',      labelEn: 'Newest First',       labelHi: 'नया पहले' },
  { value: 'price_asc',   labelEn: 'Price: Low to High', labelHi: 'कीमत: कम से ज्यादा' },
  { value: 'price_desc',  labelEn: 'Price: High to Low', labelHi: 'कीमत: ज्यादा से कम' },
  { value: 'bestselling', labelEn: 'Best Selling',       labelHi: 'सबसे ज्यादा बिका' },
  { value: 'rating',      labelEn: 'Highest Rated',      labelHi: 'सबसे अच्छी रेटिंग' },
];

const OCCASIONS = ['Wedding','Festival','Party','Casual','Office','Daily Wear','Bridal'];
const FABRICS   = ['Silk','Cotton','Chiffon','Georgette','Linen','Polyester','Blended'];
const COLORS    = ['Red','Blue','Green','Yellow','Pink','Purple','Orange','White','Black','Maroon','Gold','Beige'];
const SIZES     = ['XS','S','M','L','XL','XXL','Free Size'];

function FilterPanel({ filters, onChange, onClose }) {
  const [local, setLocal] = useState(filters);
  const { isHindi } = useLang();

  const set    = (k, v) => setLocal(p => ({ ...p, [k]: v }));
  const toggle = (k, v) => { const a = local[k] || []; setLocal(p => ({ ...p, [k]: a.includes(v) ? a.filter(x=>x!==v) : [...a,v] })); };
  const apply  = () => { onChange(local); onClose(); };
  const reset  = () => { const empty = { sort: 'recommended' }; setLocal(empty); onChange(empty); onClose(); };

  return (
    <div className="filter-panel slide-up">
      <div className="filter-header">
        <h3>{isHindi ? 'फिल्टर' : 'Filters'}</h3>
        <div className="filter-header-actions">
          <button onClick={reset} className="filter-reset">{isHindi ? 'सभी हटाएं' : 'Reset All'}</button>
          <button onClick={onClose} className="filter-close"><X size={20}/></button>
        </div>
      </div>

      <div className="filter-body">
        {/* Price Range */}
        <div className="filter-group">
          <h4>{isHindi ? 'कीमत सीमा' : 'Price Range'}</h4>
          <div className="price-range-inputs">
            <div className="price-input-wrap">
              <span>₹</span>
              <input type="number" placeholder={isHindi ? 'कम' : 'Min'} value={local.minPrice||''}
                onChange={e => set('minPrice', e.target.value)} min={0} />
            </div>
            <span>{isHindi ? 'से' : 'to'}</span>
            <div className="price-input-wrap">
              <span>₹</span>
              <input type="number" placeholder={isHindi ? 'ज्यादा' : 'Max'} value={local.maxPrice||''}
                onChange={e => set('maxPrice', e.target.value)} min={0} />
            </div>
          </div>
          <div className="price-presets">
            {[
              [isHindi?'₹४९९ से कम':'Under ₹499', 0, 499],
              [isHindi?'₹५००–₹९९९':'₹500–₹999', 500, 999],
              [isHindi?'₹१०००–₹१९९९':'₹1000–₹1999', 1000, 1999],
              [isHindi?'₹२००० से ऊपर':'Above ₹2000', 2000, ''],
            ].map(([l, mn, mx]) => (
              <button key={l} className={`chip ${local.minPrice==mn&&local.maxPrice==mx?'active':''}`}
                onClick={() => setLocal(p => ({...p, minPrice:mn, maxPrice:mx}))}>{l}</button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div className="filter-group">
          <h4>{isHindi ? 'न्यूनतम रेटिंग' : 'Minimum Rating'}</h4>
          <div className="filter-chips">
            {[4,3,2].map(r => (
              <button key={r} className={`chip ${local.rating==r?'active':''}`}
                onClick={() => set('rating', local.rating==r ? '' : r)}>
                {'★'.repeat(r)} {isHindi ? '& ऊपर' : '& above'}
              </button>
            ))}
          </div>
        </div>

        {/* Occasion */}
        <div className="filter-group">
          <h4>{isHindi ? 'अवसर' : 'Occasion'}</h4>
          <div className="filter-chips">
            {OCCASIONS.map(o => (
              <button key={o} className={`chip ${(local.occasions||[]).includes(o)?'active':''}`}
                onClick={() => toggle('occasions', o)}>{o}</button>
            ))}
          </div>
        </div>

        {/* Fabric */}
        <div className="filter-group">
          <h4>{isHindi ? 'कपड़ा' : 'Fabric'}</h4>
          <div className="filter-chips">
            {FABRICS.map(f => (
              <button key={f} className={`chip ${local.fabric===f?'active':''}`}
                onClick={() => set('fabric', local.fabric===f?'':f)}>{f}</button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div className="filter-group">
          <h4>{isHindi ? 'रंग' : 'Colour'}</h4>
          <div className="filter-chips">
            {COLORS.map(c => (
              <button key={c} className={`chip ${local.color===c?'active':''}`}
                onClick={() => set('color', local.color===c?'':c)}>{c}</button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="filter-group">
          <h4>{isHindi ? 'साइज़' : 'Size'}</h4>
          <div className="filter-chips">
            {SIZES.map(s => (
              <button key={s} className={`chip ${local.size===s?'active':''}`}
                onClick={() => set('size', local.size===s?'':s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* Availability */}
        <div className="filter-group">
          <h4>{isHindi ? 'उपलब्धता' : 'Availability'}</h4>
          <label className="filter-toggle">
            <input type="checkbox" checked={local.inStock==='true'}
              onChange={e => set('inStock', e.target.checked?'true':'')} />
            {isHindi ? 'केवल स्टॉक में' : 'In Stock Only'}
          </label>
        </div>

        {/* Product Type */}
        <div className="filter-group">
          <h4>{isHindi ? 'उत्पाद प्रकार' : 'Product Type'}</h4>
          <div className="filter-chips">
            {[
              [isHindi?'नई आमद':'New Arrival', 'isNewArrival'],
              [isHindi?'बेस्टसेलर':'Bestseller', 'isBestseller'],
              [isHindi?'ट्रेंडिंग':'Trending', 'isTrending'],
              [isHindi?'ऑफर में':'On Offer', 'isSpecialOffer'],
            ].map(([label, key]) => (
              <button key={key} className={`chip ${local[key]==='true'?'active':''}`}
                onClick={() => set(key, local[key]==='true'?'':'true')}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="filter-footer">
        <button className="btn btn-primary btn-full" onClick={apply}>
          {isHindi ? 'फिल्टर लगाएं' : 'Apply Filters'}
        </button>
      </div>
    </div>
  );
}

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { floor: floorParam } = useParams();
  const navigate = useNavigate();
  const { isHindi } = useLang();

  const getParams = useCallback(() => ({
    floor:         floorParam || searchParams.get('floor') || '',
    category:      searchParams.get('category') || '',
    subcategory:   searchParams.get('subcategory') || '',
    search:        searchParams.get('search') || '',
    sort:          searchParams.get('sort') || 'recommended',
    minPrice:      searchParams.get('minPrice') || '',
    maxPrice:      searchParams.get('maxPrice') || '',
    color:         searchParams.get('color') || '',
    size:          searchParams.get('size') || '',
    fabric:        searchParams.get('fabric') || '',
    rating:        searchParams.get('rating') || '',
    inStock:       searchParams.get('inStock') || '',
    isNewArrival:  searchParams.get('isNewArrival') || '',
    isBestseller:  searchParams.get('isBestseller') || '',
    isTrending:    searchParams.get('isTrending') || '',
    isSpecialOffer:searchParams.get('isSpecialOffer') || '',
  }), [searchParams, floorParam]);

  const [filters, setFilters]       = useState(getParams);
  const [products, setProducts]     = useState([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [hasMore, setHasMore]       = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort]     = useState(false);
  const [layout, setLayout]         = useState('grid');
  const [title, setTitle]           = useState('All Products');

  const LIMIT = 20;

  useEffect(() => {
    const p = getParams();
    setFilters(p);
    setPage(1);
    setProducts([]);
    if (p.search)                    setTitle(isHindi ? `"${p.search}" के परिणाम` : `Results for "${p.search}"`);
    else if (p.subcategory)          setTitle(p.subcategory.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));
    else if (p.floor==='ground')     setTitle(isHindi ? 'श्री शक्ति वस्त्रालय' : 'Shri Shakti Vastralaya');
    else if (p.floor==='first')      setTitle(isHindi ? 'परिवार कलेक्शन' : 'Parivar Collections');
    else if (p.category)             setTitle(p.category.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));
    else                             setTitle(isHindi ? 'सभी उत्पाद' : 'All Products');
  }, [searchParams, floorParam, getParams, isHindi]);

  const fetchProducts = useCallback(async (currentPage=1, currentFilters=filters, append=false) => {
    setLoading(true);
    try {
      const params = { ...currentFilters, page:currentPage, limit:LIMIT };
      Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });
      const res = await productsApi.getAll(params);
      const list = res.products || [];
      setProducts(prev => append ? [...prev, ...list] : list);
      setTotal(res.total || 0);
      setHasMore(currentPage < (res.pages || 1));
    } catch (err) {
      console.error('Products fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(1, filters, false); }, [filters]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchProducts(next, filters, true);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    const params = {};
    Object.entries(newFilters).forEach(([k,v]) => { if (v) params[k] = v; });
    setSearchParams(params);
  };

  const activeFilterCount = Object.entries(filters)
    .filter(([k,v]) => v && k!=='sort' && k!=='floor' && k!=='category').length;

  const currentSort = SORT_OPTIONS.find(s => s.value === filters.sort);
  const currentSortLabel = currentSort ? (isHindi ? currentSort.labelHi : currentSort.labelEn) : (isHindi ? 'सुझाया गया' : 'Recommended');

  if (showFilters) {
    return (
      <div className="page-container">
        <div className="overlay" onClick={() => setShowFilters(false)} />
        <FilterPanel filters={filters} onChange={handleFilterChange} onClose={() => setShowFilters(false)} />
      </div>
    );
  }

  return (
    <div className="product-list-page page-container">
      {/* Header */}
      <div className="list-header">
        <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20}/></button>
        <div className="list-title-wrap">
          <h1 className="list-title">{title}</h1>
          <p className="list-count">{loading ? '...' : `${total} ${isHindi?'उत्पाद':'products'}`}</p>
        </div>
        <button className="icon-btn" onClick={() => setLayout(l => l==='grid'?'list':'grid')}>
          {layout==='grid' ? <List size={20}/> : <Grid size={20}/>}
        </button>
      </div>

      {/* Filter/Sort bar */}
      <div className="filter-sort-bar">
        <div className="scroll-row" style={{ padding:'0.5rem 1rem', gap:'0.5rem' }}>
          <button className="filter-sort-btn" onClick={() => setShowSort(!showSort)}>
            <ChevronDown size={14}/>
            {isHindi ? 'क्रम:' : 'Sort:'} {currentSortLabel}
          </button>
          <button className={`filter-sort-btn ${activeFilterCount>0?'active':''}`} onClick={() => setShowFilters(true)}>
            <SlidersHorizontal size={14}/>
            {isHindi ? 'फिल्टर' : 'Filters'} {activeFilterCount>0 && `(${activeFilterCount})`}
          </button>
          <button className={`chip ${filters.isNewArrival==='true'?'active':''}`}
            onClick={() => handleFilterChange({...filters, isNewArrival: filters.isNewArrival==='true'?'':'true'})}>
            {isHindi ? 'नई आमद' : 'New'}
          </button>
          <button className={`chip ${filters.isBestseller==='true'?'active':''}`}
            onClick={() => handleFilterChange({...filters, isBestseller: filters.isBestseller==='true'?'':'true'})}>
            {isHindi ? 'बेस्टसेलर' : 'Bestseller'}
          </button>
          <button className={`chip ${filters.isTrending==='true'?'active':''}`}
            onClick={() => handleFilterChange({...filters, isTrending: filters.isTrending==='true'?'':'true'})}>
            {isHindi ? 'ट्रेंडिंग' : 'Trending'}
          </button>
        </div>
      </div>

      {/* Sort dropdown */}
      {showSort && (
        <>
          <div className="overlay" onClick={() => setShowSort(false)} style={{ zIndex:60 }} />
          <div className="sort-dropdown">
            {SORT_OPTIONS.map(opt => (
              <button key={opt.value}
                className={`sort-option ${filters.sort===opt.value?'active':''}`}
                onClick={() => { handleFilterChange({...filters, sort:opt.value}); setShowSort(false); }}>
                {isHindi ? opt.labelHi : opt.labelEn}
                {filters.sort===opt.value && <span className="sort-check">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Products */}
      {loading && products.length===0 ? (
        <div className={layout==='grid'?'product-grid':'product-list-view'} style={{ padding:'0 1rem' }}>
          {[1,2,3,4,5,6].map(i => <div key={i} className="product-skeleton shimmer" />)}
        </div>
      ) : products.length===0 ? (
        <div className="empty-state">
          <span style={{ fontSize:'3rem' }}>🔍</span>
          <h3>{isHindi ? 'कोई उत्पाद नहीं मिला' : 'No products found'}</h3>
          <p>{isHindi ? 'फिल्टर बदलकर देखें' : 'Try adjusting your filters or search term'}</p>
          <button className="btn btn-secondary" onClick={() => handleFilterChange({ sort:'recommended' })}>
            {isHindi ? 'फिल्टर हटाएं' : 'Clear Filters'}
          </button>
        </div>
      ) : (
        <div className={layout==='grid'?'product-grid':'product-list-view'}>
          {products.map(p => <ProductCard key={p._id} product={p} layout={layout} />)}
        </div>
      )}

      {hasMore && !loading && (
        <div className="load-more-wrap">
          <button className="btn btn-secondary" onClick={loadMore}>
            {isHindi ? 'और उत्पाद दिखाएं' : 'Load More Products'}
          </button>
        </div>
      )}

      {loading && products.length>0 && (
        <div className="loading-more"><div className="spinner" /></div>
      )}
    </div>
  );
}
