'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FeatherIcon from './FeatherIcon';
import styles from './Navbar.module.css';
import { getToken, removeToken } from '@/lib/storage';
import { buildKeywordSuggestions, matchSearch } from '@/lib/shoeUtils';

const MEGA_MENU_GROUPS = [
  { label: 'Man', category: 'men', prefix: "Men's" },
  { label: 'Woman', category: 'women', prefix: "Women's" },
  { label: 'Kids', category: 'kids', prefix: "Kids'" },
  { label: 'Brands', category: 'brands', prefix: '' },
];

export default function CatalogNavbar({ initialSearch = '' }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState(initialSearch);
  const [showResults, setShowResults] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [matches, setMatches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const searchBarRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setQuery(initialSearch || '');
  }, [initialSearch]);

  useEffect(() => {
    async function loadAuth() {
      const token = getToken();
      if (!token) return;
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setUser(await res.json());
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
    async function loadShoes() {
      try {
        const res = await fetch('/api/shoes');
        if (res.ok) {
          setAllProducts(await res.json());
        }
      } catch (err) {
        console.error('Failed to fetch shoes for search:', err);
      }
    }
    loadShoes();
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target)) {
        setShowResults(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setMatches([]);
      setSuggestions([]);
      setShowResults(false);
      return;
    }
    const timer = setTimeout(() => {
      const filtered = allProducts.filter((p) => matchSearch(p, q));
      setMatches(filtered);
      setSuggestions(buildKeywordSuggestions(q, filtered));
    }, 180);
    return () => clearTimeout(timer);
  }, [query, allProducts]);

  const goToSearchPage = () => {
    const q = query.trim();
    if (q) {
      setShowResults(false);
      router.push(`/products?search=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = (e) => {
    e.preventDefault();
    removeToken();
    setUser(null);
    window.location.reload();
  };

  const renderHighlighted = (text, q) => {
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <b>{text.slice(idx, idx + q.length)}</b>
        {text.slice(idx + q.length)}
      </>
    );
  };

  const defaultAvatar = user
    ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'User')}&background=111&color=fff&size=32`
    : '';

  return (
    <nav className={styles.customNavbar}>
      <div className={styles.navbarTop}>
        <div className={styles.customLogo}>
          <Link href="/">
            <img src="/asset/Logo_icon_2.png" alt="Lacelux" />
          </Link>
        </div>

        <div className={styles.searchBar} ref={searchBarRef}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search products..."
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim()) setShowResults(true);
            }}
            onFocus={() => {
              if (query.trim()) setShowResults(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                goToSearchPage();
              } else if (e.key === 'Escape') {
                setShowResults(false);
                inputRef.current?.blur();
              }
            }}
          />
          {query.trim() && (
            <button
              type="button"
              className={styles.searchClearBtn}
              onClick={() => {
                setQuery('');
                setShowResults(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <FeatherIcon name="x" size={16} />
            </button>
          )}
          <button
            type="button"
            className={styles.searchSubmitBtn}
            onClick={goToSearchPage}
            aria-label="Search"
          >
            <FeatherIcon name="search" size={20} />
          </button>

          {showResults && query.trim() && (
            <div className={styles.navSearchResults}>
              <div className={styles.searchSuggestionsCol}>
                {suggestions.length === 0 ? (
                  <p className={styles.searchNoSuggestion}>Tidak ada saran</p>
                ) : (
                  suggestions.map((sugg) => (
                    <button
                      key={sugg}
                      type="button"
                      className={styles.searchSuggestionItem}
                      onClick={() => {
                        setQuery(sugg);
                        setShowResults(true);
                        inputRef.current?.focus();
                      }}
                    >
                      <FeatherIcon name="search" size={15} color="#999" />
                      <span>{renderHighlighted(sugg, query.trim())}</span>
                    </button>
                  ))
                )}
              </div>

              <div className={styles.searchProductsCol}>
                <div className={styles.searchProductsGrid}>
                  {matches.length === 0 ? (
                    <p className={styles.searchNoResult}>No products match your search.</p>
                  ) : (
                    matches.slice(0, 6).map((item) => {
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
                          className={styles.searchProductItem}
                          onClick={() => setShowResults(false)}
                        >
                          <div className={styles.searchProductThumb}>
                            <img src={imageSrc} alt={item.name || 'Sepatu'} loading="lazy" />
                          </div>
                          <h4 className={styles.searchProductName}>{item.name || 'Unnamed'}</h4>
                          <p className={styles.searchProductPrice}>{displayPrice}</p>
                        </Link>
                      );
                    })
                  )}
                </div>
                <div className={styles.searchFooterAction}>
                  <button
                    type="button"
                    className={styles.exploreAllBtn}
                    onClick={goToSearchPage}
                  >
                    Explore All Products <FeatherIcon name="arrow-right" size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={styles.navIcons}>
          <Link href="/profile#your-cart" aria-label="Cart">
            <button type="button">
              <FeatherIcon name="shopping-cart" size={22} strokeWidth={1.5} />
            </button>
          </Link>
          <Link href="/profile#my-wishlist" aria-label="Wishlist">
            <button type="button">
              <FeatherIcon name="heart" size={22} strokeWidth={1.5} />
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
                <FeatherIcon name="user" size={22} strokeWidth={1.5} />
              </button>
            </Link>
          )}
        </div>
      </div>

      <div className={styles.navbarBottom}>
        <ul>
          <li>
            <Link href="/products?category=all-shoes">New Arrivals</Link>
          </li>
          <li>
            <Link href="/products?category=eksklusif">Exclusive</Link>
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
                  <Link href="/products?search=Running">Running</Link>
                  <Link href="/products?search=Basketball">Basketball</Link>
                  <Link href={`/products?category=${group.category}`}>Casual</Link>
                  <Link href="/products?search=Sandal">Sandals &amp; Flip-Flops</Link>
                  <Link href="/products?search=Black">All Black Shoes</Link>
                  <Link href="/products?search=White">All White Shoes</Link>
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
            <Link href="/products?category=coming-soon">Coming Soon</Link>
          </li>
          <li>
            <Link href="/products?category=sale" className={styles.saleLink}>
              SALE
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

