'use client';

import { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import CatalogNavbar from '@/components/CatalogNavbar';
import Footer from '@/components/Footer';
import FeatherIcon from '@/components/FeatherIcon';
import styles from './Catalog.module.css';
import cardStyles from '@/components/ProductCard.module.css';
import {
  detectBrand,
  detectGender,
  parsePrice,
  computeProductPricing,
  matchSearch,
  matchCategory,
} from '@/lib/shoeUtils';
import { getWishlist, toggleWishlistItem } from '@/lib/storage';

const GENDER_OPTIONS = [
  { value: 'pria', label: 'Man' },
  { value: 'wanita', label: 'Woman' },
  { value: 'unisex', label: 'Unisex' },
  { value: 'kids', label: 'Kids' },
];

const BRAND_OPTIONS = [
  { value: 'nike', label: 'Nike' },
  { value: 'adidas', label: 'Adidas' },
  { value: 'new balance', label: 'New Balance' },
  { value: 'on', label: 'ON' },
  { value: 'asics', label: 'Asics' },
  { value: 'puma', label: 'Puma' },
  { value: 'indie', label: 'Indie' },
];

const SIZE_OPTIONS = ['US 7', 'US 8', 'US 9', 'US 10', 'EU 40', 'EU 41'];

const COLOR_OPTIONS = [
  { title: 'Putih', hex: '#ffffff', border: '1px solid #ccc' },
  { title: 'Hitam', hex: '#000000' },
  { title: 'Abu-abu', hex: '#808080' },
  { title: 'Biru', hex: '#0000ff' },
  { title: 'Hijau', hex: '#008000' },
  { title: 'Coklat', hex: '#a52a2a' },
  { title: 'Krem', hex: '#f5f5dc' },
];

const ITEMS_PER_PAGE = 21;

function CatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const headerBarRef = useRef(null);

  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';

  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);

  // Filter states
  const [openGroups, setOpenGroups] = useState({
    gender: true,
    brand: true,
    size: true,
    color: true,
    price: true,
  });
  const [selectedGenders, setSelectedGenders] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);

  const syncWishlist = () => {
    const list = getWishlist();
    setWishlistIds(list.map((w) => String(w.id)));
  };

  useEffect(() => {
    syncWishlist();
    window.addEventListener('storage', syncWishlist);
    window.addEventListener('wishlist-updated', syncWishlist);
    return () => {
      window.removeEventListener('storage', syncWishlist);
      window.removeEventListener('wishlist-updated', syncWishlist);
    };
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const res = await fetch('/api/shoes');
        if (res.ok) {
          setAllProducts(await res.json());
        }
      } catch (err) {
        console.error('Gagal mengambil data dari backend API:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    categoryParam,
    searchParam,
    selectedGenders,
    selectedBrands,
    selectedSizes,
    selectedColors,
    priceMin,
    priceMax,
    sortBy,
  ]);

  const pageTitle = useMemo(() => {
    if (searchParam) return `SEARCH RESULTS: "${searchParam}"`;
    if (categoryParam) {
      let formatted = categoryParam.replace(/-/g, ' ').toUpperCase();
      if (formatted === 'PRIA') formatted = 'MAN';
      if (formatted === 'WANITA') formatted = 'WOMAN';
      if (formatted === 'ANAK') formatted = 'KIDS';
      if (formatted === 'EKSKLUSIF') formatted = 'EXCLUSIVE';
      if (formatted === 'NEW ARRIVALS') formatted = 'ALL SHOES';
      return formatted;
    }
    return 'ALL SHOES';
  }, [categoryParam, searchParam]);

  const filteredProducts = useMemo(() => {
    let result = allProducts.filter(
      (p) => matchCategory(p, categoryParam) && matchSearch(p, searchParam)
    );

    if (selectedGenders.length > 0) {
      result = result.filter((p) => {
        const gen = detectGender(p).toLowerCase();
        return selectedGenders.some((g) => {
          if (g === 'man' || g === 'men' || g === 'pria') return gen === 'men';
          if (g === 'woman' || g === 'women' || g === 'wanita') return gen === 'women';
          if (g === 'kids' || g === 'anak') return gen === 'kids';
          return gen.includes(g);
        });
      });
    }

    if (selectedBrands.length > 0) {
      result = result.filter((p) => {
        const brand = detectBrand(p).toLowerCase();
        return selectedBrands.some((b) => brand === b);
      });
    }

    if (selectedColors.length > 0) {
      result = result.filter((p) => {
        if (!p.color) return false;
        const prodColors = String(p.color).toLowerCase();
        return selectedColors.some((c) => prodColors.includes(c));
      });
    }

    if (selectedSizes.length > 0) {
      result = result.filter((p) => {
        let prodSizes = [];
        if (Array.isArray(p.sizes)) {
          prodSizes = p.sizes.map((s) => String(s).toLowerCase());
        } else if (typeof p.size === 'string') {
          prodSizes = p.size.split(',').map((s) => s.trim().toLowerCase());
        } else if (p.size) {
          prodSizes = [String(p.size).toLowerCase()];
        } else {
          return false;
        }
        return selectedSizes.some((s) => prodSizes.includes(s));
      });
    }

    const minVal = priceMin !== '' ? parseFloat(priceMin) : NaN;
    const maxVal = priceMax !== '' ? parseFloat(priceMax) : NaN;
    if (!isNaN(minVal)) {
      result = result.filter((p) => parsePrice(p.price || p.harga) / 15500 >= minVal);
    }
    if (!isNaN(maxVal)) {
      result = result.filter((p) => parsePrice(p.price || p.harga) / 15500 <= maxVal);
    }

    const sorted = [...result];
    if (sortBy === 'price-low') {
      sorted.sort((a, b) => parsePrice(a.price || a.harga) - parsePrice(b.price || b.harga));
    } else if (sortBy === 'price-high') {
      sorted.sort((a, b) => parsePrice(b.price || b.harga) - parsePrice(a.price || a.harga));
    }
    return sorted;
  }, [
    allProducts,
    categoryParam,
    searchParam,
    selectedGenders,
    selectedBrands,
    selectedColors,
    selectedSizes,
    priceMin,
    priceMax,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const productsToShow = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleArrayValue = (setter, val) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    headerBarRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleWishlist = (e, item, displayPrice, imageSrc) => {
    e.stopPropagation();
    const res = toggleWishlistItem({
      id: item._id,
      name: item.name || 'Unnamed',
      price: typeof item.price === 'string' ? item.price : displayPrice,
      image: imageSrc,
      brand: detectBrand(item),
      category: detectGender(item).toUpperCase(),
      color: item.color || '-',
    });
    if (res.requiresLogin) {
      router.push('/login');
      return;
    }
    setWishlistIds(res.wishlist.map((w) => String(w.id)));
  };

  const paginationTokens = useMemo(() => {
    const tokens = [];
    let last;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        if (last) {
          if (i - last === 2) {
            tokens.push({ type: 'page', value: last + 1 });
          } else if (i - last !== 1) {
            tokens.push({ type: 'dots', value: `dots-${i}` });
          }
        }
        tokens.push({ type: 'page', value: i });
        last = i;
      }
    }
    return tokens;
  }, [totalPages, currentPage]);

  return (
    <div className={styles.pageWrapper}>
      <CatalogNavbar initialSearch={searchParam} />

      <div className={styles.pageTitleWrapper}>
        <p className={styles.breadcrumb}>
          Home / <span>{pageTitle}</span>
        </p>
        <h1>{pageTitle}</h1>
      </div>

      <main className={styles.catalogContainer}>
        {/* Sidebar Filters */}
        <aside className={styles.filterSidebar}>
          <h3 className={styles.filterMainTitle}>Filters</h3>
          <div className={styles.filterBox}>
            {/* Gender */}
            <div className={`${styles.filterGroup} ${openGroups.gender ? styles.filterGroupOpen : ''}`}>
              <div className={styles.filterHeader} onClick={() => toggleGroup('gender')}>
                <span>Gender</span>
                <span className={styles.toggleIcon}>
                  <FeatherIcon name={openGroups.gender ? 'x' : 'plus'} size={16} />
                </span>
              </div>
              {openGroups.gender && (
                <div className={styles.filterContent}>
                  <div className={styles.filterOptions}>
                    {GENDER_OPTIONS.map((opt) => (
                      <label key={opt.value} className={styles.customCheckbox}>
                        <input
                          type="checkbox"
                          checked={selectedGenders.includes(opt.value)}
                          onChange={() => toggleArrayValue(setSelectedGenders, opt.value)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Brand */}
            <div className={`${styles.filterGroup} ${openGroups.brand ? styles.filterGroupOpen : ''}`}>
              <div className={styles.filterHeader} onClick={() => toggleGroup('brand')}>
                <span>Brand</span>
                <span className={styles.toggleIcon}>
                  <FeatherIcon name={openGroups.brand ? 'x' : 'plus'} size={16} />
                </span>
              </div>
              {openGroups.brand && (
                <div className={styles.filterContent}>
                  <div className={styles.filterSearchBox}>
                    <FeatherIcon name="search" size={14} color="#888" />
                    <input
                      type="text"
                      placeholder="Search Brand..."
                      value={brandSearch}
                      onChange={(e) => setBrandSearch(e.target.value)}
                    />
                  </div>
                  <div className={styles.filterOptions}>
                    {BRAND_OPTIONS.filter((b) =>
                      b.label.toLowerCase().includes(brandSearch.toLowerCase())
                    ).map((opt) => (
                      <label key={opt.value} className={styles.customCheckbox}>
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(opt.value)}
                          onChange={() => toggleArrayValue(setSelectedBrands, opt.value)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Size */}
            <div className={`${styles.filterGroup} ${openGroups.size ? styles.filterGroupOpen : ''}`}>
              <div className={styles.filterHeader} onClick={() => toggleGroup('size')}>
                <span>Size</span>
                <span className={styles.toggleIcon}>
                  <FeatherIcon name={openGroups.size ? 'x' : 'plus'} size={16} />
                </span>
              </div>
              {openGroups.size && (
                <div className={styles.filterContent}>
                  <div className={styles.sizeGrid}>
                    {SIZE_OPTIONS.map((sz) => {
                      const active = selectedSizes.includes(sz.toLowerCase());
                      return (
                        <button
                          key={sz}
                          type="button"
                          className={`${styles.sizeBtn} ${active ? styles.sizeBtnActive : ''}`}
                          onClick={() => toggleArrayValue(setSelectedSizes, sz.toLowerCase())}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Color */}
            <div className={`${styles.filterGroup} ${openGroups.color ? styles.filterGroupOpen : ''}`}>
              <div className={styles.filterHeader} onClick={() => toggleGroup('color')}>
                <span>Color</span>
                <span className={styles.toggleIcon}>
                  <FeatherIcon name={openGroups.color ? 'x' : 'plus'} size={16} />
                </span>
              </div>
              {openGroups.color && (
                <div className={styles.filterContent}>
                  <div className={styles.colorSwatchesGrid}>
                    {COLOR_OPTIONS.map((col) => {
                      const active = selectedColors.includes(col.title.toLowerCase());
                      return (
                        <span
                          key={col.title}
                          title={col.title}
                          className={`${styles.colorSwatch} ${active ? styles.colorSwatchActive : ''}`}
                          style={{
                            backgroundColor: col.hex,
                            border: col.border || 'none',
                          }}
                          onClick={() => toggleArrayValue(setSelectedColors, col.title.toLowerCase())}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price */}
            <div className={`${styles.filterGroup} ${openGroups.price ? styles.filterGroupOpen : ''}`}>
              <div className={styles.filterHeader} onClick={() => toggleGroup('price')}>
                <span>Price</span>
                <span className={styles.toggleIcon}>
                  <FeatherIcon name={openGroups.price ? 'x' : 'plus'} size={16} />
                </span>
              </div>
              {openGroups.price && (
                <div className={styles.filterContent}>
                  <div className={styles.priceRangeInputs}>
                    <input
                      type="number"
                      placeholder="$ Min"
                      value={priceMin}
                      onChange={(e) => setPriceMin(e.target.value)}
                    />
                    <span>-</span>
                    <input
                      type="number"
                      placeholder="$ Max"
                      value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Main Product List */}
        <section className={styles.catalogMain}>
          <div className={styles.catalogHeaderBar} ref={headerBarRef}>
            <p className={styles.productCountInfo}>
              Showing <span>{filteredProducts.length}</span> search results
            </p>
            <div>
              <select
                className={styles.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="latest">Latest Products</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className={cardStyles.productGrid}>
            {loading ? (
              <p className={styles.emptyState}>Loading products...</p>
            ) : productsToShow.length === 0 ? (
              <p className={styles.emptyState}>No products match the filter.</p>
            ) : (
              productsToShow.map((item, idx) => {
                const { displayPrice, originalPrice, discountText } = computeProductPricing(
                  item,
                  idx
                );
                const imageSrc =
                  item.imageUrl ||
                  item.image ||
                  item.img ||
                  item.image_url ||
                  'https://placehold.co/300x300?text=No+Image';
                const isWishlisted = wishlistIds.includes(String(item._id));

                return (
                  <div
                    key={item._id}
                    className={cardStyles.productCard}
                    onClick={() => router.push(`/products/detail?id=${item._id}`)}
                  >
                    <button
                      type="button"
                      className={`${cardStyles.wishlist} ${isWishlisted ? cardStyles.wishlistActive : ''}`}
                      onClick={(e) => handleToggleWishlist(e, item, displayPrice, imageSrc)}
                      aria-label="Toggle wishlist"
                    >
                      <FeatherIcon
                        name="heart"
                        size={20}
                        strokeWidth={1.5}
                        fill={isWishlisted ? '#ef4444' : 'none'}
                        color={isWishlisted ? '#ef4444' : '#111'}
                      />
                    </button>
                    <div className={cardStyles.productThumb}>
                      <img src={imageSrc} alt={item.name || 'Sepatu'} loading="lazy" />
                    </div>
                    <div className={cardStyles.productInfo}>
                      <p className={cardStyles.productBrand}>{detectBrand(item)}</p>
                      <h3 className={cardStyles.productName}>{item.name || 'Unnamed'}</h3>
                      <div className={cardStyles.productDetails}>
                        <p className={cardStyles.productCategory}>
                          {detectGender(item).toUpperCase()}
                        </p>
                        <p className={cardStyles.productColorCount}>Color : {item.color || '-'}</p>
                      </div>
                      <div className={cardStyles.productPrice}>
                        {originalPrice && discountText ? (
                          <div className={cardStyles.discountPriceRow}>
                            <span className={cardStyles.discountSalePrice}>{displayPrice}</span>
                            <span className={cardStyles.discountOldPrice}>{originalPrice}</span>
                            <span className={cardStyles.discountBadge}>{discountText}</span>
                          </div>
                        ) : (
                          <p>{displayPrice}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {totalPages > 1 && (
            <div className={styles.catalogPagination}>
              <button
                type="button"
                className={`${styles.pageArrow} ${currentPage === 1 ? styles.disabled : ''}`}
                onClick={() => handlePageChange(currentPage - 1)}
                aria-label="Previous page"
              >
                <FeatherIcon name="chevrons-left" size={20} />
              </button>
              <button
                type="button"
                className={`${styles.pageText} ${currentPage === 1 ? styles.disabled : ''}`}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Prev
              </button>

              {paginationTokens.map((tok) =>
                tok.type === 'dots' ? (
                  <span key={tok.value} className={styles.pageDots}>
                    ...
                  </span>
                ) : (
                  <button
                    key={tok.value}
                    type="button"
                    className={`${styles.pageNum} ${tok.value === currentPage ? styles.pageNumActive : ''}`}
                    onClick={() => handlePageChange(tok.value)}
                  >
                    {tok.value}
                  </button>
                )
              )}

              <button
                type="button"
                className={`${styles.pageText} ${
                  currentPage === totalPages ? styles.disabled : styles.pageTextUnderline
                }`}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>
              <button
                type="button"
                className={`${styles.pageArrow} ${currentPage === totalPages ? styles.disabled : ''}`}
                onClick={() => handlePageChange(currentPage + 1)}
                aria-label="Next page"
              >
                <FeatherIcon name="chevrons-right" size={20} />
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense fallback={<div style={{ padding: '160px 5%', textAlign: 'center' }}>Loading catalog...</div>}>
      <CatalogContent />
    </Suspense>
  );
}

