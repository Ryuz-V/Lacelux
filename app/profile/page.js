'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import CatalogNavbar from '@/components/CatalogNavbar';
import Footer from '@/components/Footer';
import FeatherIcon from '@/components/FeatherIcon';
import styles from './Profile.module.css';
import { formatCurrencyUSD } from '@/lib/shoeUtils';
import {
  getToken,
  getCart,
  saveCart,
  getOrders,
  getWishlist,
  saveWishlist,
} from '@/lib/storage';

const COUNTRIES = [
  { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' },
  { name: 'Indonesia', code: 'ID', dialCode: '+62', flag: '🇮🇩' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
  { name: 'Malaysia', code: 'MY', dialCode: '+60', flag: '🇲🇾' },
  { name: 'Singapore', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
  { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
  { name: 'India', code: 'IN', dialCode: '+91', flag: '🇮🇳' },
  { name: 'Japan', code: 'JP', dialCode: '+81', flag: '🇯🇵' },
  { name: 'China', code: 'CN', dialCode: '+86', flag: '🇨🇳' },
  { name: 'South Korea', code: 'KR', dialCode: '+82', flag: '🇰🇷' },
  { name: 'Turkey', code: 'TR', dialCode: '+90', flag: '🇹🇷' },
  { name: 'Brazil', code: 'BR', dialCode: '+55', flag: '🇧🇷' },
  { name: 'France', code: 'FR', dialCode: '+33', flag: '🇫🇷' },
  { name: 'Germany', code: 'DE', dialCode: '+49', flag: '🇩🇪' },
];

const NAV_TABS = [
  { id: '#my-accounts', label: 'My Accounts', icon: 'user' },
  { id: '#my-orders', label: 'My Orders', icon: 'shopping-bag' },
  { id: '#your-cart', label: 'Your Cart', icon: 'shopping-cart' },
  { id: '#my-wishlist', label: 'My Wishlist', icon: 'heart' },
  { id: '#notification', label: 'Notification', icon: 'bell' },
  { id: '#settings', label: 'Settings', icon: 'settings' },
];

export default function ProfilePage() {
  const router = useRouter();
  const avatarInputRef = useRef(null);
  const countryWrapRef = useRef(null);

  const [activeTab, setActiveTab] = useState('#my-accounts');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('male');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [currentCountry, setCurrentCountry] = useState(COUNTRIES[0]);
  const [avatarUrl, setAvatarUrl] = useState(
    'https://ui-avatars.com/api/?name=User&background=111&color=fff'
  );
  const [base64Avatar, setBase64Avatar] = useState(null);
  const [editingFields, setEditingFields] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash || '#my-accounts';
      setActiveTab(hash);
      setOrders(getOrders());
      setWishlist(getWishlist());
      setCart(getCart());
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    function handleOutside(e) {
      if (countryWrapRef.current && !countryWrapRef.current.contains(e.target)) {
        setCountryDropdownOpen(false);
      }
    }
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    async function fetchProfile() {
      try {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          router.push('/login');
          return;
        }
        const user = await res.json();
        setFullName(user.fullName || '');
        setUsername(user.username || '');
        setEmail(user.email || '');
        if (user.gender) setGender(user.gender);

        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
          user.fullName || 'User'
        )}&background=111&color=fff`;
        setAvatarUrl(user.avatar || defaultAvatar);

        if (user.phoneNumber) {
          const matched = COUNTRIES.find((c) => user.phoneNumber.startsWith(c.dialCode));
          if (matched) {
            setCurrentCountry(matched);
            setPhoneNumber(user.phoneNumber.substring(matched.dialCode.length));
          } else {
            setPhoneNumber(user.phoneNumber);
          }
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      }
    }
    fetchProfile();
  }, [router]);

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    window.history.replaceState(null, '', tabId);
    if (tabId === '#my-orders') setOrders(getOrders());
    if (tabId === '#my-wishlist') setWishlist(getWishlist());
    if (tabId === '#your-cart') setCart(getCart());
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target.result;
      setBase64Avatar(result);
      setAvatarUrl(result);
      setDirty(true);
    };
    reader.readAsDataURL(file);
  };

  const handlePhoneChange = (val) => {
    setDirty(true);
    if (val.startsWith('+')) {
      for (let i = 4; i > 0; i--) {
        if (val.length >= i) {
          const code = val.substring(0, i);
          const found = COUNTRIES.find((c) => c.dialCode === code);
          if (found) {
            setCurrentCountry(found);
            setPhoneNumber(val.substring(i).trim());
            return;
          }
        }
      }
    } else if (val.startsWith('62')) {
      const found = COUNTRIES.find((c) => c.dialCode === '+62');
      if (found) {
        setCurrentCountry(found);
        setPhoneNumber(val.substring(2).trim());
        return;
      }
    } else if (val.startsWith('08')) {
      const found = COUNTRIES.find((c) => c.dialCode === '+62');
      if (found) {
        setCurrentCountry(found);
        setPhoneNumber(val.substring(1).trim());
        return;
      }
    }
    setPhoneNumber(val);
  };

  const saveProfile = async (overrideGender) => {
    const token = getToken();
    if (!token) return;
    setSaving(true);

    let combinedPhone = phoneNumber;
    const cleanPhone = (phoneNumber || '').replace(/[^0-9]/g, '');
    if (cleanPhone) {
      combinedPhone = currentCountry.dialCode + cleanPhone;
    }

    const payload = {
      fullName,
      username,
      phoneNumber: combinedPhone,
      gender: overrideGender || gender,
    };
    if (base64Avatar) payload.avatar = base64Avatar;

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const result = await res.json();
        setFullName(result.user.fullName || '');
        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
          result.user.fullName || 'User'
        )}&background=111&color=fff`;
        setAvatarUrl(result.user.avatar || defaultAvatar);
        setEditingFields({});
        setDirty(false);
      }
    } catch (err) {
      console.error('Update profile error:', err);
      alert('An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const handleFieldToggle = (fieldKey) => {
    if (editingFields[fieldKey]) {
      saveProfile();
    } else {
      setEditingFields((prev) => ({ ...prev, [fieldKey]: true }));
    }
  };

  const handleRemoveWishlist = (idx) => {
    const updated = wishlist.filter((_, i) => i !== idx);
    setWishlist(updated);
    saveWishlist(updated);
  };

  const handleUpdateCartQty = (idx, delta) => {
    const updated = cart.map((item, i) =>
      i === idx ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    );
    setCart(updated);
    saveCart(updated);
  };

  const handleRemoveCartItem = (idx) => {
    const updated = cart.filter((_, i) => i !== idx);
    setCart(updated);
    saveCart(updated);
  };

  const cartGrandTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className={styles.pageWrapper}>
      <CatalogNavbar />

      <div className={styles.profileContainer}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.userHeader}>
            <img src={avatarUrl} alt="Profile" className={styles.avatar} />
            <div className={styles.userInfo}>
              <span className={styles.greeting}>Hello!</span>
              <h3 className={styles.userName}>{fullName || 'User'}</h3>
            </div>
          </div>

          <nav className={styles.sidebarNav}>
            <ul>
              {NAV_TABS.map((tab) => (
                <li key={tab.id}>
                  <button
                    type="button"
                    className={`${styles.sidebarNavBtn} ${
                      activeTab === tab.id ? styles.sidebarNavActive : ''
                    }`}
                    onClick={() => handleTabSelect(tab.id)}
                  >
                    <FeatherIcon name={tab.icon} size={16} />
                    <span>{tab.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className={styles.mainContent}>
          {/* My Accounts */}
          {activeTab === '#my-accounts' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>Personal Information</h2>
              </div>

              <div className={styles.profilePicEdit}>
                <img src={avatarUrl} alt="Profile" className={styles.mainAvatarImg} />
                <button
                  type="button"
                  className={styles.editBtn}
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="Edit avatar"
                >
                  <img
                    src="/asset/edit.png"
                    alt="edit"
                    style={{ width: 14, height: 14, filter: 'brightness(0)' }}
                  />
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleAvatarChange}
                />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveProfile();
                }}
              >
                <div className={styles.formGroup}>
                  <div className={styles.fieldLabelRow}>
                    <label htmlFor="input-fullName">Name</label>
                    <button
                      type="button"
                      className={styles.editFieldBtn}
                      onClick={() => handleFieldToggle('fullName')}
                    >
                      {editingFields.fullName
                        ? saving
                          ? 'Saving...'
                          : 'Save Change'
                        : 'Change Information'}
                    </button>
                  </div>
                  <input
                    id="input-fullName"
                    type="text"
                    readOnly={!editingFields.fullName}
                    className={`${styles.textInput} ${
                      editingFields.fullName ? styles.textInputEditable : ''
                    }`}
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>

                <div className={styles.formGroup}>
                  <div className={styles.fieldLabelRow}>
                    <label htmlFor="input-username">Username</label>
                    <button
                      type="button"
                      className={styles.editFieldBtn}
                      onClick={() => handleFieldToggle('username')}
                    >
                      {editingFields.username
                        ? saving
                          ? 'Saving...'
                          : 'Save Change'
                        : 'Change Information'}
                    </button>
                  </div>
                  <input
                    id="input-username"
                    type="text"
                    readOnly={!editingFields.username}
                    className={`${styles.textInput} ${
                      editingFields.username ? styles.textInputEditable : ''
                    }`}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Gender</label>
                  <div className={styles.radioOptions}>
                    {[
                      { value: 'male', label: 'Male' },
                      { value: 'female', label: 'Female' },
                      { value: 'other', label: 'Other' },
                    ].map((opt) => (
                      <label key={opt.value} className={styles.radioContainer}>
                        <input
                          type="radio"
                          name="gender"
                          value={opt.value}
                          checked={gender === opt.value}
                          onChange={() => {
                            setGender(opt.value);
                            saveProfile(opt.value);
                          }}
                        />
                        <span className={styles.checkmark} />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <div className={styles.fieldLabelRow}>
                    <label htmlFor="input-phoneNumber">Phone Number</label>
                    <button
                      type="button"
                      className={styles.editFieldBtn}
                      onClick={() => handleFieldToggle('phoneNumber')}
                    >
                      {editingFields.phoneNumber
                        ? saving
                          ? 'Saving...'
                          : 'Save Change'
                        : 'Change Information'}
                    </button>
                  </div>
                  <div className={styles.inputWithIconLeft} ref={countryWrapRef}>
                    <div
                      className={styles.countrySelector}
                      onClick={() => {
                        if (!editingFields.phoneNumber) return;
                        setCountryDropdownOpen((prev) => !prev);
                        setCountrySearch('');
                      }}
                    >
                      <span>{currentCountry.flag}</span>
                      <span className={styles.dialCode}>{currentCountry.dialCode}</span>
                      <FeatherIcon name="chevron-down" size={14} color="#888" />
                    </div>

                    {countryDropdownOpen && (
                      <div className={styles.countryDropdown}>
                        <div className={styles.countrySearchWrap}>
                          <input
                            type="text"
                            placeholder="Search country..."
                            className={styles.countrySearchInput}
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                          />
                        </div>
                        <ul className={styles.countryList}>
                          {COUNTRIES.filter(
                            (c) =>
                              c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
                              c.code.toLowerCase().includes(countrySearch.toLowerCase()) ||
                              c.dialCode.includes(countrySearch)
                          ).map((country) => (
                            <li
                              key={country.code}
                              className={styles.countryListItem}
                              onClick={() => {
                                setCurrentCountry(country);
                                setCountryDropdownOpen(false);
                                setDirty(true);
                              }}
                            >
                              <span style={{ marginRight: 10, fontSize: 18 }}>{country.flag}</span>
                              <span style={{ flex: 1, color: '#333' }}>
                                {country.name} ({country.code})
                              </span>
                              <span style={{ color: '#888' }}>{country.dialCode}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <input
                      id="input-phoneNumber"
                      type="text"
                      readOnly={!editingFields.phoneNumber}
                      className={styles.phoneInput}
                      value={phoneNumber}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <div className={styles.fieldLabelRow}>
                    <label htmlFor="input-email">Email</label>
                    <button
                      type="button"
                      className={styles.editFieldBtn}
                      onClick={() => handleFieldToggle('email')}
                    >
                      {editingFields.email
                        ? saving
                          ? 'Saving...'
                          : 'Save Change'
                        : 'Change Information'}
                    </button>
                  </div>
                  <input
                    id="input-email"
                    type="email"
                    readOnly={!editingFields.email}
                    className={`${styles.textInput} ${
                      editingFields.email ? styles.textInputEditable : ''
                    }`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>

                {dirty && (
                  <div className={styles.formGroup}>
                    <button type="submit" className={styles.saveProfileBtn} disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* My Orders */}
          {activeTab === '#my-orders' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>My Orders</h2>
              </div>
              {orders.length === 0 ? (
                <div className={styles.emptyBox}>
                  <img src="/asset/empty_notification.png" alt="No orders" />
                  <p>Belum Ada Pesanan</p>
                </div>
              ) : (
                <div className={styles.ordersList}>
                  {orders.map((order, idx) => (
                    <div key={idx} className={styles.orderCard}>
                      <img src={order.image} alt={order.name} />
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 5px', fontSize: 16 }}>{order.name}</h3>
                        <p style={{ margin: 0, fontSize: 13, color: '#666' }}>
                          Size: {order.size} | Qty: {order.qty}
                        </p>
                        <p style={{ margin: '5px 0 0', fontSize: 14, fontWeight: 600 }}>
                          {formatCurrencyUSD(order.price * order.qty)}
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className={styles.orderStatus}>{order.status || 'Processing'}</span>
                        <p style={{ margin: '5px 0 0', fontSize: 12, color: '#999' }}>
                          {order.date || ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* My Wishlist */}
          {activeTab === '#my-wishlist' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>My Wishlist</h2>
              </div>
              {wishlist.length === 0 ? (
                <p style={{ padding: '20px 0', color: '#666', fontSize: 16 }}>
                  You have no items in your wishlist yet.
                </p>
              ) : (
                <div className={styles.wishlistGrid}>
                  {wishlist.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className={styles.wishlistCard}>
                      <button
                        type="button"
                        className={styles.removeWishlistBtn}
                        onClick={() => handleRemoveWishlist(idx)}
                        title="Remove from wishlist"
                      >
                        <FeatherIcon name="heart" size={20} color="#ef4444" fill="#ef4444" />
                      </button>
                      <div
                        className={styles.wishlistImgWrap}
                        onClick={() => router.push(`/products/detail?id=${item.id}`)}
                      >
                        <img src={item.image} alt={item.name} />
                      </div>
                      <div className={styles.wishlistCardInfo}>
                        <div
                          style={{
                            fontSize: 11,
                            color: '#888',
                            textTransform: 'uppercase',
                            fontWeight: 500,
                            marginBottom: 5,
                          }}
                        >
                          {item.brand || 'BRAND'}
                        </div>
                        <h3
                          style={{
                            margin: '0 0 10px',
                            fontSize: 15,
                            fontWeight: 600,
                            color: '#111',
                            cursor: 'pointer',
                          }}
                          onClick={() => router.push(`/products/detail?id=${item.id}`)}
                        >
                          {item.name}
                        </h3>
                        <div style={{ marginTop: 'auto' }}>
                          <div
                            style={{
                              fontSize: 11,
                              color: '#888',
                              textTransform: 'uppercase',
                              marginBottom: 3,
                            }}
                          >
                            {item.category || 'UNISEX'}
                          </div>
                          <div style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>
                            Color : {item.color || '-'}
                          </div>
                          <div style={{ fontSize: 16, fontWeight: 700, color: '#111' }}>
                            {item.price}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Your Cart */}
          {activeTab === '#your-cart' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>Your Cart</h2>
              </div>

              <div className={styles.cartTableHeader}>
                <div style={{ flex: 2 }}>Item</div>
                <div style={{ flex: 1 }}>Price</div>
                <div style={{ flex: 1, textAlign: 'center' }}>Qty</div>
                <div style={{ flex: 1, textAlign: 'right' }}>Subtotal</div>
              </div>

              {cart.length === 0 ? (
                <p style={{ padding: 20, color: '#666', fontSize: 16, textAlign: 'center' }}>
                  Your cart is empty.
                </p>
              ) : (
                <>
                  {cart.map((item, idx) => (
                    <div key={`${item.name}-${item.size}-${idx}`} className={styles.cartRow}>
                      <div style={{ flex: 2, display: 'flex', alignItems: 'center', gap: 20 }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: 80, height: 'auto', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>
                            {item.brand || 'LACELUX'}
                          </div>
                          <div style={{ fontWeight: 500, fontSize: 15, margin: '4px 0' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>
                            Size: {item.size || 'Default'}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveCartItem(idx)}
                            style={{
                              fontSize: 13,
                              color: '#0066cc',
                              textDecoration: 'underline',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 0,
                              fontFamily: 'inherit',
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div style={{ flex: 1, fontSize: 15 }}>{formatCurrencyUSD(item.price)}</div>
                      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            onClick={() => handleUpdateCartQty(idx, -1)}
                          >
                            -
                          </button>
                          <input
                            type="text"
                            readOnly
                            value={item.quantity}
                            className={styles.qtyInput}
                          />
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            onClick={() => handleUpdateCartQty(idx, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div
                        style={{ flex: 1, textAlign: 'right', fontWeight: 600, fontSize: 16 }}
                      >
                        {formatCurrencyUSD(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}

                  <div className={styles.cartSummaryBox}>
                    <div className={styles.cartSummaryInner}>
                      <div style={{ flex: 1, minWidth: 220 }}>
                        <label style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                          Discount Code
                        </label>
                        <div style={{ display: 'flex', gap: 10 }}>
                          <input
                            type="text"
                            placeholder="Enter discount code"
                            style={{
                              flex: 1,
                              padding: 10,
                              border: '1px solid #ddd',
                              borderRadius: 4,
                              outline: 'none',
                              fontFamily: 'inherit',
                            }}
                          />
                          <button
                            type="button"
                            style={{
                              padding: '10px 20px',
                              background: '#333',
                              color: '#fff',
                              border: 'none',
                              borderRadius: 4,
                              cursor: 'pointer',
                              fontFamily: 'inherit',
                            }}
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                      <div
                        style={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          alignItems: 'flex-end',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            width: '100%',
                            maxWidth: 250,
                            fontWeight: 600,
                            fontSize: 18,
                            marginBottom: 15,
                          }}
                        >
                          <span>Total:</span>
                          <span>{formatCurrencyUSD(cartGrandTotal)}</span>
                        </div>
                        <button
                          type="button"
                          className={styles.checkoutBtn}
                          onClick={() => router.push('/payment?source=cart')}
                        >
                          Proceed to Checkout
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Notification */}
          {activeTab === '#notification' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>Notification</h2>
              </div>
              <div className={styles.emptyBox}>
                <img src="/asset/empty_notification.png" alt="No notifications" />
                <p>Belum Ada Update Pesanan</p>
              </div>
            </div>
          )}

          {/* Settings */}
          {activeTab === '#settings' && (
            <div>
              <div className={styles.mainHeader}>
                <h2>Settings</h2>
              </div>

              <div className={styles.settingsGroup}>
                <div className={styles.settingsGroupHeader}>
                  <h3>Notifikasi Email</h3>
                  <p>
                    Notifikasi tentang keamanan akun dan pengingat penting tidak dapat dinonaktifkan
                  </p>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Status Pesanan</h4>
                    <p>Informasi terbaru dari status pesanan</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.slider} />
                  </label>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Promosi</h4>
                    <p>Informasi eksklusif tentang promo dan penawaran yang akan datang</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" />
                    <span className={styles.slider} />
                  </label>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Survei Pembeli</h4>
                    <p>Terima survei untuk memberi penilaian dan saran pelayanan yang lebih baik</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" />
                    <span className={styles.slider} />
                  </label>
                </div>
              </div>

              <div className={styles.settingsGroup}>
                <div className={styles.settingsGroupHeader}>
                  <h3>Notifikasi SMS</h3>
                  <p>
                    Notifikasi tentang keamanan akun dan pengingat penting tidak dapat dinonaktifkan
                  </p>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Promosi</h4>
                    <p>Informasi eksklusif tentang promo dan penawaran yang akan datang</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.slider} />
                  </label>
                </div>
              </div>

              <div className={styles.settingsGroup}>
                <div className={styles.settingsGroupHeader}>
                  <h3>Notifikasi WhatsApp</h3>
                  <p>
                    Notifikasi tentang keamanan akun dan pengingat penting tidak dapat dinonaktifkan.
                  </p>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Pesanan</h4>
                    <p>Informasi terbaru dari status pesanan</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.slider} />
                  </label>
                </div>
                <div className={styles.settingsItem}>
                  <div className={styles.settingsText}>
                    <h4>Promosi</h4>
                    <p>Informasi eksklusif tentang promo dan penawaran yang akan datang</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.slider} />
                  </label>
                </div>
              </div>

              <div style={{ marginTop: 40, textAlign: 'center' }}>
                <button type="button" className={styles.deleteAccountBtn}>
                  Hapus Akun
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

