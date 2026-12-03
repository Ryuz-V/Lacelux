'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FeatherIcon from './FeatherIcon';
import styles from './Navbar.module.css';
import { getToken, removeToken } from '@/lib/storage';
import { detectBrand } from '@/lib/shoeUtils';

const MEGA_MENU_GROUPS = [
  { label: 'Man', category: 'men', prefix: "Men's" },
  { label: 'Woman', category: 'women', prefix: "Women's" },
  { label: 'Kids', category: 'kids', prefix: "Kids'" },
  { label: 'Brands', category: 'brands', prefix: '' },
];

export default function HomeNavbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatches, setSearchMatches] = useState([]);
  const [allProductsCache, setAllProductsCache] = useState(null);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function loadAuth() {
      const token = getToken();
      if (!token) return;
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          removeToken();
        }
      } catch (err) {
        console.error('Error checking auth:', err);
      }
    }
    loadAuth();
  }, []);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      document.body.classList.add('no-scroll');
      setTimeout(() => searchInputRef.current?.focus(), 200);
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [searchOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchMatches([]);
      return;
    }

    const timer = setTimeout(async () => {
      let products = allProductsCache;
      if (!products) {
        try {
          const res = await fetch('/api/shoes');
          if (res.ok) {
            products = await res.json();
            setAllProductsCache(products);
          } else {
            products = [];
          }
        } catch {
          products = [];
        }
      }
      const ql = q.toLowerCase();
      const filtered = products
        .filter((p) => {
          const name = (p.name || p.title || '').toLowerCase();
          const brand = detectBrand(p).toLowerCase();
          return name.includes(ql) || brand.includes(ql);
        })
        .slice(0, 6);
      setSearchMatches(filtered);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, allProductsCache]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      setSearchOpen(false);
      router.push(`/products?search=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    removeToken();
    setUser(null);
    window.location.reload();
  };

  const defaultAvatar = user
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=111&color=fff&size=32`
    : '';

  return (
    <nav className={`${styles.homeNav} ${scrolled ? styles.scrolled : ''}`}>
      <Link href="/" className={styles.logo}>
        <img src="/asset/Tab_Logo_W.png" alt="Lacelux" className={styles.iconWhite} />
        <img src="/asset/Logo_icon_2.png" alt="Lacelux" className={styles.iconBlack} />
      </Link>

      <div className={styles.headerNav}>
        <ul>
          <li>
            <Link href="/products?category=all-shoes" className={styles.noWrap}>
              New Arrivals
            </Link>
          </li>

          {MEGA_MENU_GROUPS.map((group) => (
            <li key={group.label} className={styles.dropdown}>
              <Link href={`/products?category=${group.category}`}>{group.label}</Link>
              <div className={styles.megaMenu}>
                <div className={styles.column}>
                  <h3>Shoes</h3>
                  <Link href={`/products?category=${group.category}`}>
                    All {group.prefix ? `${group.prefix} ` : ''}Shoes
                  </Link>
                  <Link href={`/products?search=Running`}>Running</Link>
                  <Link href={`/products?search=Basketball`}>Basketball</Link>
                  <Link href={`/products?category=${group.category}`}>Casual</Link>
                  <Link href={`/products?search=Sandal`}>Sandals &amp; Flip-Flops</Link>
                  <Link href={`/products?search=Black`}>All Black Shoes</Link>
                  <Link href={`/products?search=White`}>All White Shoes</Link>
                </div>
                <div className={styles.column}>
                  <h3>Clothing</h3>
                  <Link href={`/products?category=${group.category}`}>
                    All {group.prefix ? `${group.prefix} ` : ''}Clothing
                  </Link>
                  <Link href="/products">T-Shirts</Link>
                  <Link href="/products">Shorts</Link>
                  <Link href="/products">Pants</Link>
                  <Link href="/products">Hoodies</Link>
                  <Link href="/products">Jackets</Link>
                </div>
                <div className={styles.column}>
                  <h3>Accessories</h3>
                  <Link href={`/products?category=${group.category}`}>
                    All {group.prefix ? `${group.prefix} ` : ''}Accessories
                  </Link>
                  <Link href="/products">Hats</Link>
                  <Link href="/products">Bags</Link>
                  <Link href="/products">Socks</Link>
                  <Link href="/products">Shoe Care</Link>
                  <Link href="/products">Sports Equipment</Link>
                  <Link href="/products">Crocs Jibbitz</Link>
                </div>
                <div className={styles.column}>
                  <h3>Icons</h3>
                  <Link href="/products?search=Air Max">Nike Air Max</Link>
                  <Link href="/products?search=530">New Balance 530</Link>
                  <Link href="/products?search=Adistar">Adistar</Link>
                  <Link href="/products?search=Asics">Asics GT-2160</Link>
                  <Link href="/products?search=Spezial">Handball Spezial</Link>
                  <Link href="/products?search=Adizero">Adizero Evo SL</Link>
                </div>
              </div>
            </li>
          ))}

          <li>
            <Link href="/products?category=coming-soon" className={styles.noWrap}>
              Coming Soon
            </Link>
          </li>
        </ul>

        <div className={styles.menu}>
          <button
            type="button"
            className={styles.searchBtn}
            onClick={() => setSearchOpen(true)}
          >
            <FeatherIcon name="search" size={18} />
            <span>SEARCH</span>
          </button>

          <Link href="/profile#your-cart" aria-label="Cart">
            <button type="button">
              <FeatherIcon name="shopping-cart" size={22} />
            </button>
          </Link>

          <Link href="/profile#my-wishlist" aria-label="Wishlist">
            <button type="button">
              <FeatherIcon name="heart" size={22} />
            </button>
          </Link>

          {user ? (
            <div
              ref={dropdownRef}
              className={`${styles.userDropdownWrapper} ${dropdownOpen ? styles.active : ''}`}
            >
              <button
                type="button"
                className={styles.avatarBtn}
                title={`Account (${user.fullName})`}
                onClick={(e) => {
                  e.stopPropagation();
                  setDropdownOpen((prev) => !prev);
                }}
              >
                <img src={user.avatar || defaultAvatar} alt={user.fullName} />
              </button>
              <div className={styles.userDropdownMenu}>
                <Link href="/profile" className={styles.dropdownItem}>
                  Profile
                </Link>
                <Link href="/profile#my-orders" className={styles.dropdownItem}>
                  My Order
                </Link>
                <Link href="/profile#settings" className={styles.dropdownItem}>
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${styles.dropdownItem} ${styles.logoutBtn}`}
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <Link href="/login" aria-label="Login">
              <button type="button">
                <FeatherIcon name="user" size={22} />
              </button>
            </Link>
          )}
        </div>
      </div>

      {/* Fullscreen Search Overlay */}
      <div className={`${styles.searchOverlay} ${searchOpen ? styles.active : ''}`}>
        <div className={styles.searchOverlayHeader}>
          <form onSubmit={handleSearchSubmit} className={styles.searchFormOverlay}>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search Products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoComplete="off"
            />
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
            >
              CLEAR
            </button>
            <button type="submit" className={styles.searchSubmit} aria-label="Submit search">
              <FeatherIcon name="search" size={20} />
            </button>
          </form>
          <button
            type="button"
            className={styles.closeSearchOverlay}
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
          >
            <FeatherIcon name="x" size={26} />
          </button>
        </div>

        <div className={`${styles.searchResultsArea} ${searchQuery.trim() ? styles.active : ''}`}>
          <h3>
            {searchMatches.length === 0
              ? `Tidak ada hasil untuk "${searchQuery.trim()}"`
              : `Hasil untuk "${searchQuery.trim()}"`}
          </h3>
          <div className={styles.suggestedGrid}>
            {searchMatches.length === 0 ? (
              <p className={styles.searchResultsEmpty}>
                Coba kata kunci lain, misalnya nama brand atau tipe sepatu.
              </p>
            ) : (
              searchMatches.map((item) => {
                const imageSrc =
                  item.imageUrl ||
                  item.image ||
                  item.img ||
                  item.image_url ||
                  'https://placehold.co/300x300?text=No+Image';
                let displayPrice = item.price || item.harga || 'Rp 0';
                if (typeof displayPrice === 'number') {
                  displayPrice = 'Rp. ' + displayPrice.toLocaleString('id-ID');
                }
                return (
                  <Link
                    key={item._id}
                    href={`/products/detail?id=${item._id}`}
                    className={styles.suggestedItem}
                    onClick={() => setSearchOpen(false)}
                  >
                    <div className={styles.suggestedThumb}>
                      <img src={imageSrc} alt={item.name || 'Sepatu'} />
                    </div>
                    <div className={styles.suggestedInfo}>
                      <p className={styles.suggestedBrand}>{detectBrand(item)}</p>
                      <h4>{item.name || 'Unnamed'}</h4>
                      <p>{displayPrice}</p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
          <div className={styles.searchExploreAll}>
            <Link
              href={`/products?search=${encodeURIComponent(searchQuery.trim())}`}
              onClick={() => setSearchOpen(false)}
            >
              Explore All Products <FeatherIcon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

