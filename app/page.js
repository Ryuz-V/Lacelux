'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import HomeNavbar from '@/components/HomeNavbar';
import Footer from '@/components/Footer';
import FeatherIcon from '@/components/FeatherIcon';
import styles from './Home.module.css';
import cardStyles from '@/components/ProductCard.module.css';
import { detectBrand } from '@/lib/shoeUtils';
import { getWishlist, toggleWishlistItem } from '@/lib/storage';

const BOLD_PRODUCTS = [
  {
    brand: 'NEW BALANCE',
    name: '1906R Unisex Sneakers - Grey',
    cat: 'Unisex',
    color: 'Gray',
    price: '$165.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/8/0886-NEWU740BM2005007-1.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'ON',
    name: "Cloudmonster 1 Women's Sneakers - Lavender Urchin",
    cat: 'Women',
    color: 'Lavender',
    price: '$195.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NIKE-FFSSBNIK5-NIKCD6404107-White.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'ON',
    name: "Cloud 6 Women's Sneakers - Ether Tyrian",
    cat: 'Women',
    color: 'Lavender',
    price: '$169.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NEW-BALANCE-FFSCSNEWA-NEWU7407MK-Grey.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'ON',
    name: "Cloud 6 Women's Sneakers - Oyster Biscuit",
    cat: 'Women',
    color: 'Gray',
    price: '$169.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-PUMA-FFSSEPMAA-PMA401581-01-White.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NIKE',
    name: 'Nike Air Max 90',
    cat: "Men's Shoes",
    color: 'Black',
    price: '$135.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NEW-BALANCE-FFSSBNEWA-NEWMR530KA-Grey.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NIKE',
    name: "Nike Blazer Mid '77 Vintage",
    cat: "Men's Shoes",
    color: 'White',
    price: '$95.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-ASICS-FFSSEASIA-ASI23A542107-Cream.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NIKE',
    name: 'Nike Air Max 270',
    cat: "Men's Shoes",
    color: 'Red',
    price: '$149.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NIKE-F34KBNIK5-NIKIH1401402-Blue.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'NIKE',
    name: 'Nike React Vision',
    cat: "Men's Shoes",
    color: 'Blue',
    price: '$125.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-ADIDAS-FFSSBADI5-ADIIH6813-Brown.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
];

const RECOMMENDED_PRODUCTS = [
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
  {
    brand: 'ASICS',
    name: 'Gel-Kayano 30',
    cat: "Men's Shoes",
    color: 'Black/Merah',
    price: '$160.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-ASICS-FFSSEASIA-ASI23A542107-Cream.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'PUMA',
    name: 'Velocity Nitro',
    cat: "Women's Shoes",
    color: 'Pink',
    price: '$130.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-PUMA-FFSSEPMAA-PMA401581-01-White.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'CONVERSE',
    name: 'Chuck Taylor 70s',
    cat: 'Unisex',
    color: 'White/Biru',
    price: '$85.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-NIKE-F34KBNIK5-NIKIH1401402-Blue.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
  {
    brand: 'ADIDAS',
    name: 'Ultraboost Light',
    cat: "Men's Shoes",
    color: 'Light Brown',
    price: '$190.00',
    img: 'https://www.footlocker.id/media/catalog/product/0/1/01-ADIDAS-FFSSBADI5-ADIIH6813-Brown.jpg?width=300&height=300&quality=80&fit=cover&dpr=2',
  },
];

const SPOTLIGHT_ITEMS = [
  {
    title: 'Sneakers',
    badge: 'NEW',
    desc: 'Designed for everyday comfort and effortless style. Perfect for casual outfits, streetwear looks, and daily adventures.',
    image: 'https://images.pexels.com/photos/1021145/pexels-photo-1021145.jpeg',
  },
  {
    title: 'Running',
    desc: 'Lightweight, breathable, and built for performance. Engineered to keep every run comfortable from start to finish.',
    image:
      'https://manofmany.com/_next/image?url=https%3A%2F%2Fapi.manofmany.com%2Fwp-content%2Fuploads%2F2024%2F08%2FOn-Running-5.jpg&w=1200&q=90',
  },
  {
    title: 'Boots',
    desc: 'Durable footwear with extra support and protection. Ideal for outdoor activities, rugged terrain, or adding a bold touch to your style.',
    image: 'https://www.cotswoldtrading.com/blog/wp-content/uploads/2024/03/IMG_5859.jpg',
  },
  {
    title: 'Loafers',
    desc: 'Classic slip-on shoes that combine elegance with everyday comfort. Perfect for both smart casual and formal occasions.',
    image:
      'https://www.melvin-hamilton.com/cdn/shop/files/Men_Loafers_SS24_Leonardo_46_bis_1280x_crop_center.jpg?v=1709830269',
  },
  {
    title: 'Slip-On',
    desc: 'Easy to wear and made for convenience. A comfortable everyday choice with a clean, minimalist look.',
    image: 'https://vibae.com/cdn/shop/files/2026-7-20_ZUMA_Linen_Pacific_Blue_1.jpg?v=1784540000&width=600',
  },
];

const TESTIMONIALS = [
  {
    quote:
      '"Absolutely love my new pair of Pro Runners! They are incredibly lightweight yet give amazing support. Finally found my perfect walking and running buddy. Highly recommended!"',
    name: 'Alex Johnson',
    role: 'Verified Buyer',
    img: '/asset/testimonial_person.png',
  },
  {
    quote:
      '"The Cloud Walkers changed my daily commute. I no longer feel foot fatigue after standing for hours. Best investment for my feet!"',
    name: 'Sarah Miller',
    role: 'Verified Buyer',
    img: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
  {
    quote:
      '"Bold design and unmatched comfort. I get compliments every time I wear my Hyper Dunks. Will definitely buy another pair soon. Great quality!"',
    name: 'Michael Chen',
    role: 'Verified Buyer',
    img: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
  },
];

const BRAND_LOGOS = [
  { src: '/asset/Nike_Logo.png', alt: 'Nike' },
  { src: '/asset/Puma_Logo.png', alt: 'Puma' },
  { src: '/asset/Converse_logo.png', alt: 'Converse' },
  { src: '/asset/DC-Shoes-Logo.png', alt: 'DC' },
  { src: '/asset/asics_logo.png', alt: 'Asics' },
];

export default function HomePage() {
  const router = useRouter();
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [recPage, setRecPage] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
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

  const handleOpenDummyProduct = (prod) => {
    const params = new URLSearchParams({
      dummy_name: prod.name,
      dummy_img: prod.img,
      dummy_price: prod.price,
      dummy_brand: detectBrand(prod),
      dummy_cat: prod.cat,
    });
    router.push(`/products/detail?${params.toString()}`);
  };

  const handleToggleWishlist = (e, prod) => {
    e.stopPropagation();
    const id = prod.name.toLowerCase().replace(/\s+/g, '-');
    const res = toggleWishlistItem({
      id,
      name: prod.name,
      price: prod.price,
      image: prod.img,
      brand: detectBrand(prod),
      category: prod.cat,
      color: prod.color,
    });
    if (res.requiresLogin) {
      router.push('/login');
      return;
    }
    setWishlistIds(res.wishlist.map((w) => String(w.id)));
  };

  const recItemsPerPage = 4;
  const visibleRecommended = RECOMMENDED_PRODUCTS.slice(
    recPage * recItemsPerPage,
    (recPage + 1) * recItemsPerPage
  );

  const activeTestimonial = TESTIMONIALS[testimonialIndex];

  return (
    <>
      <HomeNavbar />

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.slideshow}>
          <video autoPlay loop muted playsInline>
            <source src="/asset/0724.mp4" type="video/mp4" />
          </video>
        </div>
        <div className={styles.heroContent}>
          <h1>Lacelux</h1>
          <p>Walking is not just about moving forward it&apos;s about having a purpose.</p>
          <div className={styles.heroButtons}>
            <Link href="/products?category=all-shoes" className={styles.heroBtn}>
              Explore
            </Link>
            <Link href="/signup" className={styles.heroBtn}>
              Become A Partner
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Marquee */}
      <section className={styles.brandsSection}>
        <div className={styles.brandMarquee}>
          <div className={styles.brandTrack}>
            {[...BRAND_LOGOS, ...BRAND_LOGOS, ...BRAND_LOGOS].map((logo, idx) => (
              <img key={idx} src={logo.src} alt={logo.alt} />
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className={styles.categories} id="categories">
        <div className={styles.categoryGrid}>
          <div className={`${styles.categoryCard} ${styles.categoryCardLarge}`}>
            <img src="/asset/cat_women.png" alt="Women Collection" />
            <div className={styles.categoryContent}>
              <h2>Women Collection</h2>
              <Link href="/products?category=women" className={styles.shopNow}>
                SHOP NOW
              </Link>
            </div>
          </div>
          <div className={styles.categoryStack}>
            <div className={styles.categoryCard}>
              <img src="/asset/cat_men.png" alt="Men Collection" />
              <div className={styles.categoryContent}>
                <h2>Men Collection</h2>
                <Link href="/products?category=men" className={styles.shopNow}>
                  SHOP NOW
                </Link>
              </div>
            </div>
            <div className={styles.categoryCard}>
              <img src="/asset/cat_kids.png" alt="Kids Collection" />
              <div className={styles.categoryContent}>
                <h2>Kids Collection</h2>
                <Link href="/products?category=kids" className={styles.shopNow}>
                  SHOP NOW
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promo Summer */}
      <section className={styles.promoSummer}>
        <div className={styles.promoWrapper}>
          <div className={styles.promoContent}>
            <span>Check Trendy Design</span>
            <h1>The spring summer cool collection</h1>
            <Link href="/products?category=all-shoes" className={styles.btnPrimary}>
              Shop collection
            </Link>
          </div>
          <div className={styles.promoImage}>
            <img src="/asset/promo_summer.png" alt="Summer Collection" />
            <div className={styles.scriptOverlay}>Summer collection</div>
          </div>
        </div>
      </section>

      {/* Bold / Trending Grid */}
      <section className={styles.productGridSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.headerLeft}>
            <h2>We are Bold.</h2>
            <p>
              Bold design, pushing boundaries, shoes that stand out. Each pair combines innovation,
              comfort, and style, designed to make a bold statement and elevate every occasion
              effortlessly.
            </p>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.bgText}>TRENDING</div>
            <div className={styles.headerStatsRow}>
              <Link href="/products" className={styles.btnShowMore}>
                Show More
              </Link>
            </div>
          </div>
        </div>

        <div className={cardStyles.productGrid}>
          {BOLD_PRODUCTS.map((prod) => {
            const id = prod.name.toLowerCase().replace(/\s+/g, '-');
            const isWishlisted = wishlistIds.includes(id);
            return (
              <div
                key={id}
                className={cardStyles.productCard}
                onClick={() => handleOpenDummyProduct(prod)}
              >
                <button
                  type="button"
                  className={`${cardStyles.wishlist} ${isWishlisted ? cardStyles.wishlistActive : ''}`}
                  onClick={(e) => handleToggleWishlist(e, prod)}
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

      {/* Featured Spotlight */}
      <section className={styles.featuredSpotlight}>
        <div className={styles.spotlightWrapper}>
          <div className={styles.spotlightNav}>
            <ul>
              {SPOTLIGHT_ITEMS.map((item, idx) => (
                <li
                  key={item.title}
                  className={idx === spotlightIndex ? styles.active : ''}
                  onClick={() => setSpotlightIndex(idx)}
                >
                  <div className={styles.navHeader}>
                    <span>{item.title}</span>
                    {item.badge && <span className={styles.badgeNew}>{item.badge}</span>}
                  </div>
                  <div className={styles.navDesc}>{item.desc}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.spotlightImage}>
            <img src={SPOTLIGHT_ITEMS[spotlightIndex].image} alt={SPOTLIGHT_ITEMS[spotlightIndex].title} />
            <div className={styles.scriptText}>Fashion Shoes</div>
          </div>
        </div>
      </section>

      {/* Recommended Carousel */}
      <section className={styles.trendingSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.headerLeft}>
            <h2>Recommended</h2>
            <p>
              Discover our handpicked collection of footwear, carefully selected to offer the perfect
              balance of style, comfort, and quality.
            </p>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.bgText}>STYLISH</div>
            <div className={styles.headerStatsRow}>
              <button
                type="button"
                className={styles.navBtn}
                aria-label="Previous"
                onClick={() => setRecPage((p) => (p > 0 ? p - 1 : p))}
              >
                <FeatherIcon name="chevron-left" size={20} />
              </button>
              <button
                type="button"
                className={styles.navBtn}
                aria-label="Next"
                onClick={() =>
                  setRecPage((p) =>
                    (p + 1) * recItemsPerPage < RECOMMENDED_PRODUCTS.length ? p + 1 : p
                  )
                }
              >
                <FeatherIcon name="chevron-right" size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className={cardStyles.productGrid}>
          {visibleRecommended.map((prod) => {
            const id = prod.name.toLowerCase().replace(/\s+/g, '-');
            const isWishlisted = wishlistIds.includes(id);
            return (
              <div
                key={id}
                className={cardStyles.productCard}
                onClick={() => handleOpenDummyProduct(prod)}
              >
                <button
                  type="button"
                  className={`${cardStyles.wishlist} ${isWishlisted ? cardStyles.wishlistActive : ''}`}
                  onClick={(e) => handleToggleWishlist(e, prod)}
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
                  <p className={cardStyles.productBrand}>{detectBrand(prod)}</p>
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

      {/* Gallery Grid */}
      <section className={styles.galleryGrid}>
        {[1, 2, 3, 4].map((num) => (
          <div key={num} className={styles.gridItem}>
            <img src={`/asset/${num}.webp`} alt={`Koleksi ${num}`} />
          </div>
        ))}
      </section>

      {/* Full Offer Banner */}
      <section className={styles.offerBannerFull}>
        <div className={styles.bannerContent}>
          <h2>FLAT 60% OFF ON PREMIUM SHOES</h2>
          <Link href="/products?category=sale" className={styles.btnSecondary}>
            SHOP NOW
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className={styles.storySection}>
        <div className={styles.storyWrapper}>
          <div className={styles.storyHeading}>
            <h2>Explore the feedback from our customers about our products!</h2>
          </div>
          <div className={styles.storyContent}>
            <div className={styles.quoteHeader}>
              <svg
                width="40"
                height="30"
                viewBox="0 0 50 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={styles.squiggle}
              >
                <path
                  d="M5 25 C 15 -5, 35 35, 45 5"
                  stroke="#FBBF24"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className={styles.rating}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <FeatherIcon
                    key={star}
                    name="star"
                    size={18}
                    fill="#f59e0b"
                    color="#f59e0b"
                  />
                ))}
              </div>
            </div>
            <p className={styles.quote}>{activeTestimonial.quote}</p>
            <div className={styles.storyFooter}>
              <div className={styles.author}>
                <img src={activeTestimonial.img} alt={activeTestimonial.name} />
                <div className={styles.authorInfo}>
                  <strong>{activeTestimonial.name}</strong>
                  <span>{activeTestimonial.role}</span>
                </div>
              </div>
              <div className={styles.navButtons}>
                <button
                  type="button"
                  className={styles.navBtn}
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                  }
                >
                  <FeatherIcon name="chevron-left" size={20} />
                </button>
                <button
                  type="button"
                  className={styles.navBtn}
                  aria-label="Next testimonial"
                  onClick={() => setTestimonialIndex((i) => (i + 1) % TESTIMONIALS.length)}
                >
                  <FeatherIcon name="chevron-right" size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

