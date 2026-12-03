'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import CatalogNavbar from '@/components/CatalogNavbar';
import FeatherIcon from '@/components/FeatherIcon';
import styles from './Payment.module.css';
import { formatCurrencyUSD } from '@/lib/shoeUtils';
import {
  getCart,
  clearCart,
  getOrders,
  saveOrders,
  getWishlist,
  toggleWishlistItem,
} from '@/lib/storage';

const PAYMENT_CATEGORIES = [
  {
    id: 'cc',
    title: 'Credit Card',
    options: [
      { value: 'visa', label: 'Visa', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg' },
      { value: 'mastercard', label: 'Mastercard', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg' },
      { value: 'jcb', label: 'JCB', logo: 'https://upload.wikimedia.org/wikipedia/commons/4/40/JCB_logo.svg' },
      { value: 'amex', label: 'American Express', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/American_Express_logo_%282018%29.svg' },
    ],
  },
  {
    id: 'bt',
    title: 'Bank Transfer',
    options: [
      { value: 'swift', label: 'SWIFT', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/Swift_logo.svg' },
      { value: 'tt', label: 'Telegraphic Transfer', icon: 'briefcase' },
      { value: 'loc', label: 'Letter of Credit', icon: 'file-text' },
    ],
  },
  {
    id: 'ew',
    title: 'E-Wallet',
    options: [
      { value: 'paypal', label: 'PayPal', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg' },
      { value: 'applepay', label: 'Apple Pay', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b0/Apple_Pay_logo.svg' },
      { value: 'googlepay', label: 'Google Pay / Google Wallet', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg' },
      { value: 'alipay', label: 'Alipay', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/Alipay_logo.svg' },
    ],
  },
];

function PaymentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const source = searchParams.get('source');

  const [checkoutItems, setCheckoutItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [openAccordion, setOpenAccordion] = useState('cc');
  const [paymentMethod, setPaymentMethod] = useState('visa');

  useEffect(() => {
    setWishlistIds(getWishlist().map((w) => String(w.id)));

    if (source === 'cart') {
      setCheckoutItems(getCart());
    } else {
      const pName = searchParams.get('name');
      const pPrice = searchParams.get('price') || '0';
      const pImg = searchParams.get('img') || '';
      const pSize = searchParams.get('size') || 'N/A';
      const pQty = searchParams.get('qty') || '1';

      let numPrice = parseFloat(pPrice.replace(/[^0-9.]/g, ''));
      if (isNaN(numPrice)) numPrice = 0;
      let qty = parseInt(pQty, 10);
      if (isNaN(qty)) qty = 1;

      if (pName) {
        setCheckoutItems([
          {
            name: pName,
            price: numPrice,
            image: pImg,
            size: pSize,
            quantity: qty,
          },
        ]);
      }
    }
  }, [source, searchParams]);

  const subtotal = checkoutItems.reduce((sum, item) => {
    const price = parseFloat(item.price) || 0;
    const qty = parseInt(item.quantity || item.qty || 1, 10);
    return sum + price * qty;
  }, 0);

  const shipping = 10;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const handleToggleWishlist = (item) => {
    const id = item.name.toLowerCase().replace(/\s+/g, '-');
    const res = toggleWishlistItem({
      id,
      name: item.name,
      price: formatCurrencyUSD(item.price),
      image: item.image,
    });
    if (res.requiresLogin) {
      router.push('/login');
      return;
    }
    setWishlistIds(res.wishlist.map((w) => String(w.id)));
  };

  const handleOrderNow = () => {
    const orders = getOrders();
    checkoutItems.forEach((item) => {
      const itemPrice = parseFloat(item.price) || 0;
      const itemQty = parseInt(item.quantity || item.qty || 1, 10);
      orders.push({
        name: item.name,
        price: itemPrice,
        image: item.image,
        size: item.size,
        qty: itemQty,
        paymentMethod,
        status: 'Processing',
        date: new Date().toLocaleDateString('id-ID'),
      });
    });

    saveOrders(orders);
    if (source === 'cart') {
      clearCart();
    }
    alert('Your order has been placed successfully!');
    router.push('/profile#my-orders');
  };

  return (
    <div className={styles.pageWrapper}>
      <CatalogNavbar />

      <main className={styles.checkoutContainer}>
        <div className={styles.checkoutContent}>
          <div>
            {/* Product Details */}
            <div className={styles.checkoutBox}>
              <h2>Product Details</h2>
              {checkoutItems.length === 0 ? (
                <p className={styles.productMeta}>No items selected for checkout.</p>
              ) : (
                checkoutItems.map((item, idx) => {
                  const id = item.name.toLowerCase().replace(/\s+/g, '-');
                  const isWishlisted = wishlistIds.includes(id);
                  const itemPrice = parseFloat(item.price) || 0;
                  const itemQty = parseInt(item.quantity || item.qty || 1, 10);
                  return (
                    <div key={`${id}-${idx}`} className={styles.productInfoRow}>
                      <img src={item.image} alt={item.name} className={styles.productThumb} />
                      <div className={styles.productInfoText}>
                        <button
                          type="button"
                          className={styles.wishlistBtnOverlay}
                          onClick={() => handleToggleWishlist(item)}
                          aria-label="Toggle wishlist"
                        >
                          <FeatherIcon
                            name="heart"
                            size={18}
                            fill={isWishlisted ? '#ef4444' : 'none'}
                            color={isWishlisted ? '#ef4444' : '#111'}
                          />
                        </button>
                        <h3>{item.name}</h3>
                        <p className={styles.productMeta}>Size: {item.size || 'N/A'}</p>
                        <p className={styles.productMeta}>Qty: {itemQty}</p>
                        <p className={styles.productItemPrice}>{formatCurrencyUSD(itemPrice)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Delivery Address */}
            <div className={styles.checkoutBox}>
              <h2>Delivery Address</h2>
              <form>
                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input type="text" placeholder="e.g. John Doe" required />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone Number</label>
                  <input type="tel" placeholder="+62 812 3456 7890" required />
                </div>
                <div className={styles.formGroup}>
                  <label>Full Address</label>
                  <textarea rows={3} placeholder="Street name, building, house no." required />
                </div>
                <div className={styles.formRow}>
                  <div className={`${styles.formGroup} ${styles.half}`}>
                    <label>City</label>
                    <input type="text" placeholder="Jakarta" required />
                  </div>
                  <div className={`${styles.formGroup} ${styles.half}`}>
                    <label>Zip Code</label>
                    <input type="text" placeholder="10110" required />
                  </div>
                </div>
              </form>
            </div>

            {/* Payment Method */}
            <div className={styles.checkoutBox}>
              <h2>Payment Method</h2>
              <div className={styles.paymentAccordion}>
                {PAYMENT_CATEGORIES.map((cat) => {
                  const isOpen = openAccordion === cat.id;
                  return (
                    <div
                      key={cat.id}
                      className={`${styles.accordionItem} ${isOpen ? styles.accordionItemActive : ''}`}
                    >
                      <div
                        className={styles.accordionHeader}
                        onClick={() => setOpenAccordion(isOpen ? '' : cat.id)}
                      >
                        <span>{cat.title}</span>
                        <span className={styles.accordionArrow}>
                          <FeatherIcon name="chevron-down" size={18} />
                        </span>
                      </div>
                      {isOpen && (
                        <div className={styles.accordionBody}>
                          <div className={styles.paymentOptionList}>
                            {cat.options.map((opt) => (
                              <label key={opt.value} className={styles.paymentRadio}>
                                <input
                                  type="radio"
                                  name="payment_agent"
                                  value={opt.value}
                                  checked={paymentMethod === opt.value}
                                  onChange={(e) => setPaymentMethod(e.target.value)}
                                />
                                {opt.logo ? (
                                  <img
                                    src={opt.logo}
                                    alt={opt.label}
                                    className={styles.paymentLogo}
                                  />
                                ) : (
                                  <span className={styles.paymentIcon}>
                                    <FeatherIcon name={opt.icon} size={20} />
                                  </span>
                                )}
                                <span>{opt.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button type="button" className={styles.orderNowBtn} onClick={handleOrderNow}>
              Order Now
            </button>
          </div>

          {/* Right Summary */}
          <div>
            <div className={styles.checkoutBox}>
              <h2>Order Summary</h2>
              <div className={styles.summaryLine}>
                <span>Subtotal</span>
                <span>{formatCurrencyUSD(subtotal)}</span>
              </div>
              <div className={styles.summaryLine}>
                <span>Shipping Fee</span>
                <span>{formatCurrencyUSD(shipping)}</span>
              </div>
              <div className={styles.summaryLine}>
                <span>Tax (10%)</span>
                <span>{formatCurrencyUSD(tax)}</span>
              </div>
              <hr className={styles.summaryHr} />
              <div className={`${styles.summaryLine} ${styles.totalLine}`}>
                <span>Total Cost</span>
                <span>{formatCurrencyUSD(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div style={{ padding: '170px 5%', textAlign: 'center' }}>Loading checkout...</div>}>
      <PaymentContent />
    </Suspense>
  );
}

