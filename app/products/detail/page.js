'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import CatalogNavbar from '@/components/CatalogNavbar';
import Footer from '@/components/Footer';
import FeatherIcon from '@/components/FeatherIcon';
import styles from './ProductDetail.module.css';
import cardStyles from '@/components/ProductCard.module.css';
import { detectBrand, computeProductPricing } from '@/lib/shoeUtils';
import { getWishlist, toggleWishlistItem, getCart, saveCart } from '@/lib/storage';

const SIMILAR_PRODUCTS = [
  {
    brand: 'NIKE',
    name: 'Pro Runner Elite',
    cat: "Men's Shoes",
    color: 'White',
    price: '$185.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-ADIDAS-F34KBADI5-ADIJS1778-Green.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NIKE',
    name: 'Hyper Dunk',
    cat: "Men's Shoes",
    color: 'Black',
    price: '$155.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-PUMA-FFSSEPMAA-PMA313454-01-Blue.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'ON',
    name: 'Cloud Walkers',
    cat: 'Unisex',
    color: 'Gray',
    price: '$120.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NIKE-FFSSBNIK5-NIKFV2295002-Black.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NEW BALANCE',
    name: 'Trail Blazer',
    cat: "Men's Shoes",
    color: 'Brown',
    price: '$145.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NEW-BALANCE-FFSSBNEWA-NEWMR530CK-Grey.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
];

function generateDummyReviews() {
  const names = [
    'CampTheHit', 'SalmaH', 'AlexB', 'Jordan12', 'SneakerHead99', 'MariaT', 'JohnDoe',
    'ShoeLover', 'ChrisP', 'DavidG', 'SarahM', 'MichaelS', 'EmilyR', 'DanielK',
    'JessicaW', 'MatthewL', 'AshleyC', 'KevinB', 'AmandaJ', 'BrianM',
  ];
  return names.map((user, i) => ({
    user,
    date: `${(i % 14) + 1} days ago`,
    title: i % 2 === 0 ? 'Super comfy' : 'I love it',
    text:
      i % 2 === 0
        ? 'Dunk low very comfy and true to size. Already got 2 and will definitely get more!'
        : 'Runs a little big but nothing too serious. Look just as pictured.',
    source: 'Originally posted on Nike',
  }));
}

const DEFAULT_REVIEWS = generateDummyReviews();

const FALLBACK_PRODUCT = {
  id: 'dummy-id',
  brand: 'Nike',
  title: "Nike Dunk Low Women's Basketball Shoes - Photon Dust",
  category: 'Women',
  sku: '0886-NIKDD1503103',
  price: '$72.00',
  oldPrice: '$103.00',
  discount: '30% OFF',
  rating: 4.3,
  reviewCount: 375,
  images: [
    'https://placehold.co/600x400?text=Nike+Dunk+1',
    'https://placehold.co/600x400?text=Nike+Dunk+2',
    'https://placehold.co/600x400?text=Nike+Dunk+3',
  ],
  sizes: ['US 6.5', 'US 8', 'US 8.5'],
  description: `
    <h3>Nike Dunk Low</h3>
    <ul>
      <li>There may be a 1-2cm difference in measurements depending on the development and manufacturing process.</li>
    </ul>
    <h3>Color Disclaimer:</h3>
    <ul>
      <li>Actual colors may vary. This is due to the fact that every computer monitor has a different capability to display colors, we cannot guarantee that the color you see accurately portrays the true color of the product.</li>
    </ul>
  `,
  reviews: DEFAULT_REVIEWS,
};

function ProductDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const productId = searchParams.get('id');
  const dummyName = searchParams.get('dummy_name');
  const dummyBrand = searchParams.get('dummy_brand');
  const dummyCat = searchParams.get('dummy_cat');
  const dummyPrice = searchParams.get('dummy_price');
  const dummyOldPrice = searchParams.get('dummy_old_price');
  const dummyDiscount = searchParams.get('dummy_discount');
  const dummyImg = searchParams.get('dummy_img');

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('details');
  const [hoverStar, setHoverStar] = useState(0);
  const [selectedStar, setSelectedStar] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [wishlistIds, setWishlistIds] = useState([]);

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
    async function loadProduct() {
      setLoading(true);
      setSelectedSize('');
      setReviewPage(1);

      try {
        if (productId) {
          const res = await fetch('/api/shoes');
          if (res.ok) {
            const products = await res.json();
            const found = products.find((p) => String(p._id) === String(productId));
            if (found) {
              const { displayPrice, originalPrice, discountText } = computeProductPricing(
                found,
                0,
                productId
              );
              let determinedCategory = 'Unisex';
              const info = (
                (found.category || '') +
                ' ' +
                (found.gender || '') +
                ' ' +
                (found.name || '')
              ).toLowerCase();
              if (info.includes('wanita') || info.includes('women') || info.includes('girl')) {
                determinedCategory = 'Women';
              } else if (info.includes('pria') || info.includes('men') || info.includes('boy')) {
                determinedCategory = 'Men';
              } else if (info.includes('anak') || info.includes('kids') || info.includes('toddler')) {
                determinedCategory = 'Kids';
              }
              const determinedBrand = detectBrand(found);
              const imgUrl =
                found.imageUrl || found.image || 'https://placehold.co/600x400?text=No+Image';

              const mapped = {
                id: String(found._id),
                brand: determinedBrand,
                title: found.name || found.title || 'Unnamed',
                category: determinedCategory,
                sku: `LCLX-${String(found._id).slice(-6).toUpperCase()}`,
                price: displayPrice,
                oldPrice: originalPrice,
                discount: discountText,
                rating: found.rating || 4.3,
                reviewCount: found.reviewCount || 375,
                images: [imgUrl],
                sizes: found.sizes || ['US 6.5', 'US 7', 'US 8', 'US 8.5', 'US 9', 'US 10'],
                description:
                  found.description ||
                  `
                  <h3>${determinedBrand} ${found.name || 'Produk'}</h3>
                  <ul>
                    <li>There may be a 1-2cm difference in measurements depending on the development and manufacturing process.</li>
                  </ul>
                  <h3>Color Disclaimer:</h3>
                  <ul>
                    <li>Actual colors may vary. This is due to the fact that every computer monitor has a different capability to display colors, we cannot guarantee that the color you see accurately portrays the true color of the product.</li>
                  </ul>
                `,
                reviews: found.reviews || DEFAULT_REVIEWS,
              };
              setProduct(mapped);
              setActiveImage(mapped.images[0]);
              document.title = mapped.title;
              setLoading(false);
              return;
            }
          }
        }

        if (dummyName) {
          const img = dummyImg || 'https://placehold.co/600x400?text=No+Image';
          const brand = dummyBrand || 'Lacelux';
          const dummy = {
            id: dummyName.toLowerCase().replace(/\s+/g, '-'),
            brand,
            title: dummyName,
            category: dummyCat || 'Unisex',
            sku: `LCLX-${dummyName.slice(0, 4).toUpperCase().replace(/\s+/g, '')}001`,
            price: dummyPrice || '$95.00',
            oldPrice: dummyOldPrice || '',
            discount: dummyDiscount || '',
            rating: 4.8,
            reviewCount: 20,
            images: [img, img, img],
            sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11'],
            description: `
              <h3>${brand} ${dummyName}</h3>
              <p>Designed for everyday comfort and effortless style. Perfect for casual outfits, streetwear looks, and daily adventures.</p>
              <ul>
                <li>High quality materials.</li>
                <li>True to size fit.</li>
              </ul>
            `,
            reviews: DEFAULT_REVIEWS,
          };
          setProduct(dummy);
          setActiveImage(dummy.images[0]);
          document.title = dummy.title;
          setLoading(false);
          return;
        }

        setProduct(FALLBACK_PRODUCT);
        setActiveImage(FALLBACK_PRODUCT.images[0]);
        document.title = FALLBACK_PRODUCT.title;
      } catch (err) {
        console.error('Error loading product:', err);
        setProduct(FALLBACK_PRODUCT);
        setActiveImage(FALLBACK_PRODUCT.images[0]);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [productId, dummyName, dummyBrand, dummyCat, dummyPrice, dummyOldPrice, dummyDiscount, dummyImg]);

  const handleToggleMainWishlist = () => {
    if (!product) return;
    const res = toggleWishlistItem({
      id: product.id,
      name: product.title,
      price: product.price,
      image: product.images[0],
      brand: product.brand,
      category: product.category,
    });
    if (res.requiresLogin) {
      router.push('/login');
      return;
    }
    setWishlistIds(res.wishlist.map((w) => String(w.id)));
  };

  const handleBuyNow = () => {
    if (!product) return;
    const params = new URLSearchParams({
      name: product.title,
      price: product.price,
      img: activeImage || product.images[0],
      size: selectedSize || 'Default',
      qty: String(quantity),
    });
    router.push(`/payment?${params.toString()}`);
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedSize) {
      alert('Please select a size first.');
      return;
    }
    let numericPrice = parseFloat(String(product.price).replace(/[^0-9.]/g, ''));
    if (isNaN(numericPrice)) numericPrice = 0;

    const cart = getCart();
    const existing = cart.find(
      (item) => item.name === product.title && item.size === selectedSize
    );
    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      cart.push({
        name: product.title,
        price: numericPrice,
        image: activeImage || product.images[0],
        size: selectedSize,
        quantity: Number(quantity),
        brand: product.brand || 'Lacelux',
      });
    }
    saveCart(cart);
    router.push('/profile#your-cart');
  };

  const reviewsPerPage = 10;
  const totalReviews = product?.reviews?.length || 0;
  const totalReviewPages = Math.max(1, Math.ceil(totalReviews / reviewsPerPage));
  const visibleReviews = useMemo(() => {
    if (!product?.reviews) return [];
    const start = (reviewPage - 1) * reviewsPerPage;
    return product.reviews.slice(start, start + reviewsPerPage);
  }, [product, reviewPage]);

  const isMainWishlisted = product ? wishlistIds.includes(String(product.id)) : false;

  return (
    <div className={styles.pageWrapper}>
      <CatalogNavbar />

      <div className={styles.pageTitleWrapper}>
        <p className={styles.breadcrumb}>
          Home / <span>{product ? product.title : 'New Arrivals'}</span>
        </p>
      </div>

      {loading || !product ? (
        <div className={styles.loadingText}>Loading All Product...</div>
      ) : (
        <div className={styles.productContainer}>
          <div className={styles.productTop}>
            {/* Gallery */}
            <div className={styles.gallerySection}>
              <div className={styles.thumbnailContainer}>
                {product.images.map((imgSrc, idx) => (
                  <img
                    key={idx}
                    src={imgSrc}
                    alt={`${product.title} ${idx + 1}`}
                    className={activeImage === imgSrc ? styles.activeThumb : ''}
                    onClick={() => setActiveImage(imgSrc)}
                  />
                ))}
              </div>
              <div className={styles.mainImageWrapper}>
                <button
                  type="button"
                  className={styles.wishlistBtnOverlay}
                  onClick={handleToggleMainWishlist}
                  aria-label="Toggle wishlist"
                >
                  <FeatherIcon
                    name="heart"
                    size={22}
                    fill={isMainWishlisted ? '#ef4444' : 'none'}
                    color={isMainWishlisted ? '#ef4444' : '#111'}
                  />
                </button>
                <img src={activeImage || product.images[0]} alt={product.title} />
              </div>
            </div>

            {/* Product Info */}
            <div className={styles.infoSection}>
              <span className={styles.productBrand}>{product.brand}</span>
              <h1 className={styles.productTitle}>{product.title}</h1>
              <p className={styles.productSku}>
                {product.category} | {product.sku}
              </p>

              <div className={styles.priceWrapper}>
                <span className={styles.productPrice}>{product.price}</span>
                {product.oldPrice && (
                  <span className={styles.productOldPrice}>{product.oldPrice}</span>
                )}
                {product.discount && (
                  <span className={styles.productDiscount}>{product.discount}</span>
                )}
              </div>

              <div className={styles.productRating}>
                <span className={styles.ratingStarsLarge}>★★★★☆</span>
                <span
                  className={styles.ratingCountLink}
                  onClick={() => setActiveTab('reviews')}
                >
                  {product.rating} ({product.reviewCount})
                </span>
                <a
                  href="#reviews-section"
                  className={styles.writeReviewLink}
                  onClick={() => setActiveTab('reviews')}
                >
                  Write a review
                </a>
              </div>

              {/* Size Picker */}
              <div className={styles.sizeSection}>
                <div className={styles.sizeLabelTitle}>Size</div>
                <div className={styles.sizeGuideRow}>
                  <div className={styles.sizeGuideLeft}>
                    <div className={styles.iconCircle}>
                      <FeatherIcon name="maximize" size={14} />
                    </div>
                    <span>Size guide</span>
                  </div>
                </div>
                <div className={styles.infoBox}>
                  <img src="/asset/info.webp" alt="info" className={styles.infoIcon} />
                  <p>Sizes may vary between styles. Scan your feet to find your size.</p>
                </div>
                <div className={styles.sizeGrid}>
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`${styles.sizeBtn} ${selectedSize === sz ? styles.sizeBtnSelected : ''}`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.infoBox}>
                <FeatherIcon name="corner-up-left" size={20} color="#555" />
                <p>
                  <strong>Returns:</strong> Free and Easy Returns for selected items within 7 days
                  of purchase. Click{' '}
                  <a href="#">
                    here <FeatherIcon name="external-link" size={12} />
                  </a>{' '}
                  for more info.
                </p>
              </div>

              <div className={`${styles.infoBox} ${styles.shippingBox}`}>
                <FeatherIcon name="truck" size={24} color="#555" />
                <p>
                  <strong>Free Shipping Available.</strong>
                  <br />
                  Checkout Now!
                </p>
              </div>

              <div className={styles.quantitySection}>
                <label htmlFor="quantity">Quantity</label>
                <select
                  id="quantity"
                  className={styles.quantitySelect}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.actionButtons}>
                <button type="button" className={styles.btnBuy} onClick={handleBuyNow}>
                  Buy Now
                </button>
                <button
                  type="button"
                  className={`${styles.btnCart} ${!selectedSize ? styles.btnCartDisabled : ''}`}
                  onClick={handleAddToCart}
                >
                  Add To Cart
                </button>
              </div>

              <div className={styles.extraLinks}>
                <a href="#">
                  <FeatherIcon name="check-square" size={16} /> Check in-store availability
                </a>
                <a href="#">
                  <FeatherIcon name="share-2" size={16} /> Share
                </a>
              </div>
            </div>
          </div>

          {/* Details & Reviews Tabs */}
          <div className={styles.tabsSection} id="reviews-section">
            <div className={styles.tabHeaders}>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'details' ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab('details')}
              >
                Details
              </button>
              <button
                type="button"
                className={`${styles.tabBtn} ${activeTab === 'reviews' ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews ★★★★☆ <span>({product.reviewCount})</span>
              </button>
            </div>

            {activeTab === 'details' ? (
              <div
                className={styles.tabBox}
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            ) : (
              <div className={styles.tabBox}>
                <h2 className={styles.reviewsHeading}>Reviews</h2>
                <div className={styles.reviewsTopPanel}>
                  <div className={styles.ratingSnapshot}>
                    <h3>Rating Snapshot</h3>
                    <p className={styles.snapshotSubtext}>Select a row below to filter reviews.</p>
                    <div className={styles.ratingBars}>
                      {[
                        { label: '5 stars', pct: '69%', count: 259, color: '#2563eb' },
                        { label: '4 stars', pct: '9%', count: 32, color: '#2563eb' },
                        { label: '3 stars', pct: '10%', count: 36, color: '#2563eb' },
                        { label: '2 stars', pct: '6%', count: 24, color: '#2563eb' },
                        { label: '1 star', pct: '6%', count: 24, color: '#dc2626' },
                      ].map((bar) => (
                        <div key={bar.label} className={styles.barRow}>
                          <span style={{ minWidth: 48 }}>{bar.label}</span>
                          <div className={styles.barBg}>
                            <div className={styles.barFill} style={{ width: bar.pct }} />
                          </div>
                          <span style={{ minWidth: 28, textAlign: 'right', color: bar.color }}>
                            {bar.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={styles.overallRatingPanel}>
                    <p className={styles.overallRatingLabel}>Overall Rating</p>
                    <div className={styles.overallRatingScore}>{product.rating}</div>
                    <div className={styles.overallRatingStars}>
                      {'★'.repeat(Math.round(product.rating)) +
                        '☆'.repeat(5 - Math.round(product.rating))}
                    </div>
                    <span className={styles.overallRatingLink}>
                      {product.reviewCount} Reviews
                    </span>
                  </div>

                  <div className={styles.reviewThisProduct}>
                    <p className={styles.reviewThisTitle}>Review this Product</p>
                    <div className={styles.starRatingInput}>
                      {[1, 2, 3, 4, 5].map((val) => {
                        const active = val <= (hoverStar || selectedStar);
                        return (
                          <button
                            key={val}
                            type="button"
                            className={`${styles.starBox} ${active ? styles.starBoxActive : ''}`}
                            onMouseEnter={() => setHoverStar(val)}
                            onMouseLeave={() => setHoverStar(0)}
                            onClick={() => setSelectedStar(val)}
                            aria-label={`${val} stars`}
                          >
                            {active ? '★' : '☆'}
                          </button>
                        );
                      })}
                    </div>
                    <p className={styles.reviewThisNote}>
                      Adding a review will require a valid email for verification
                    </p>
                  </div>
                </div>

                <div className={styles.reviewsFilterSection}>
                  <p className={styles.filterLabel}>Filter Reviews</p>
                  <div className={styles.filterDropdowns}>
                    <select className={styles.filterSelect}>
                      <option value="">Rating</option>
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                      <option value="2">2 Stars</option>
                      <option value="1">1 Star</option>
                    </select>
                    <select className={styles.filterSelect}>
                      <option value="">Locale</option>
                      <option value="id">Indonesia</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>

                <div className={styles.reviewsFilterRow}>
                  <span className={styles.reviewTotalLabel}>
                    {(reviewPage - 1) * reviewsPerPage + 1} –{' '}
                    {Math.min(reviewPage * reviewsPerPage, totalReviews)} of {product.reviewCount}{' '}
                    Reviews
                  </span>
                  <div className={styles.sortGroup}>
                    <label htmlFor="review-sort" className={styles.sortLabel}>
                      Sort by
                    </label>
                    <select id="review-sort" className={styles.reviewSortSelect}>
                      <option value="newest">Most Recent</option>
                      <option value="highest">Highest Rating</option>
                      <option value="lowest">Lowest Rating</option>
                      <option value="helpful">Most Helpful</option>
                    </select>
                  </div>
                </div>

                <div className={styles.reviewList}>
                  {visibleReviews.map((rev, idx) => (
                    <div key={idx} className={styles.reviewItem}>
                      <div className={styles.reviewUser}>{rev.user}</div>
                      <div className={styles.reviewBody}>
                        <div className={styles.reviewMeta}>★★★★★ {rev.date}</div>
                        <div className={styles.reviewTitleText}>{rev.title}</div>
                        <div className={styles.reviewDesc}>{rev.text}</div>
                        <div className={styles.reviewSource}>
                          <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>✔</span>{' '}
                          {rev.source}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.reviewPagination}>
                  <span className={styles.reviewPageInfo}>
                    Page {reviewPage} of {totalReviewPages}
                  </span>
                  <div className={styles.reviewPageBtns}>
                    <button
                      type="button"
                      className={styles.pageBtn}
                      disabled={reviewPage === 1}
                      onClick={() => setReviewPage((p) => Math.max(1, p - 1))}
                    >
                      &#8249;
                    </button>
                    <button
                      type="button"
                      className={styles.pageBtn}
                      disabled={reviewPage >= totalReviewPages}
                      onClick={() => setReviewPage((p) => Math.min(totalReviewPages, p + 1))}
                    >
                      &#8250;
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Similar Products */}
      <section className={styles.similarSection}>
        <div className={styles.similarHeader}>
          <h2>Similar Product</h2>
        </div>
        <div className={cardStyles.productGrid}>
          {SIMILAR_PRODUCTS.map((prod) => {
            const id = prod.name.toLowerCase().replace(/\s+/g, '-');
            const isWishlisted = wishlistIds.includes(id);
            return (
              <div
                key={id}
                className={cardStyles.productCard}
                onClick={() => {
                  const params = new URLSearchParams({
                    dummy_name: prod.name,
                    dummy_img: prod.img,
                    dummy_price: prod.price,
                    dummy_brand: prod.brand,
                    dummy_cat: prod.cat,
                  });
                  router.push(`/products/detail?${params.toString()}`);
                }}
              >
                <button
                  type="button"
                  className={`${cardStyles.wishlist} ${isWishlisted ? cardStyles.wishlistActive : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    const res = toggleWishlistItem({
                      id,
                      name: prod.name,
                      price: prod.price,
                      image: prod.img,
                      brand: prod.brand,
                      category: prod.cat,
                      color: prod.color,
                    });
                    if (res.requiresLogin) {
                      router.push('/login');
                      return;
                    }
                    setWishlistIds(res.wishlist.map((w) => String(w.id)));
                  }}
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
                  <img src={prod.img} alt={prod.name} />
                </div>
                <div className={cardStyles.productInfo}>
                  <p className={cardStyles.productBrand}>{prod.brand}</p>
                  <h3 className={cardStyles.productName}>{prod.name}</h3>
                  <div className={cardStyles.productDetails}>
                    <p className={cardStyles.productCategory}>{prod.cat}</p>
                    <p className={cardStyles.productColorCount}>Color : {prod.color}</p>
                  </div>
                  <div className={cardStyles.productPrice}>
                    <p>{prod.price}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div style={{ padding: '160px 5%', textAlign: 'center' }}>Loading product...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}

