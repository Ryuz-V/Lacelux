'use client';

import { useState } from 'react';
import Link from 'next/link';
import FeatherIcon from './FeatherIcon';
import styles from './Footer.module.css';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    alert('Thank you for subscribing to our newsletter!');
    setEmail('');
  };

  return (
    <footer className={styles.mainFooter}>
      <div className={styles.footerContainer}>
        <div className={styles.footerTopRow}>
          <div>
            <img src="/asset/Tab_Logo_W.png" alt="Lacelux" className={styles.footerLogoImg} />
          </div>
          <div className={styles.footerEmailSignup}>
            <p className={styles.emailLabel}>Join Our Newsletter</p>
            <form className={styles.footerEmailForm} onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="EMAIL"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" aria-label="Subscribe">
                <FeatherIcon name="arrow-right" size={18} />
              </button>
            </form>
          </div>
        </div>

        <div className={styles.footerDivider} />

        <div className={styles.footerBottomRow}>
          <div className={styles.footerNavColumns}>
            <div className={styles.footerNavGroup}>
              <h4 className={styles.footerNavTitle}>Support</h4>
              <ul>
                <li><Link href="#">FAQ</Link></li>
                <li><Link href="#">Contact Us</Link></li>
                <li><Link href="#">Delivery</Link></li>
                <li><Link href="#">Size Guide</Link></li>
              </ul>
            </div>

            <div className={styles.footerNavGroup}>
              <ul className={styles.noTitleList}>
                <li><Link href="#">Return Policy</Link></li>
                <li><Link href="#">Privacy Policy</Link></li>
                <li><Link href="#">Terms of Purchase</Link></li>
              </ul>
            </div>

            <div className={styles.footerNavGroup}>
              <h4 className={styles.footerNavTitle}>About Lacelux</h4>
              <ul>
                <li><Link href="#">About Us</Link></li>
                <li><Link href="#">SiteMap</Link></li>
                <li><Link href="#">Operational Hours: Monday - Sunday, 24 hours</Link></li>
              </ul>
            </div>
          </div>

          <div className={styles.footerRightPanel}>
            <p className={styles.moreInspirationLabel}>More Inspiration</p>
            <div className={styles.footerSocialIcons}>
              <a href="#" aria-label="Email">
                <FeatherIcon name="mail" size={16} />
              </a>
              <a href="#" aria-label="Twitter">
                <FeatherIcon name="twitter" size={16} />
              </a>
              <a href="#" aria-label="Instagram">
                <FeatherIcon name="instagram" size={16} />
              </a>
              <a href="#" aria-label="WhatsApp">
                <svg viewBox="0 0 448 512" width="16" height="16" fill="currentColor">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.4-8.6-44.6-27.6-16.5-14.7-27.6-32.8-30.8-38.4-3.2-5.6-.3-8.6 2.4-11.4 2.5-2.5 5.5-6.5 8.3-9.8 2.8-3.3 3.7-5.6 5.5-9.3 1.8-3.7.9-6.9-.5-9.8-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.7 23.5 9.2 31.6 11.8 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
                </svg>
              </a>
              <a href="#" aria-label="YouTube">
                <FeatherIcon name="youtube" size={16} />
              </a>
            </div>
            <div className={styles.footerAppBanner}>
              <img src="/asset/Tab_Logo_W.png" alt="Lacelux App" />
              <span>Download Our App</span>
            </div>
          </div>
        </div>

        <div className={styles.footerCopyright}>
          <p>&copy; 2026 Lacelux. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

