'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FeatherIcon from '@/components/FeatherIcon';
import styles from '../login/Auth.module.css';
import { setToken } from '@/lib/storage';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json();

      if (res.ok) {
        setToken(data.token);
        router.push('/');
      } else {
        setError(data.message || 'Terjadi kesalahan saat registrasi.');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.rightPanel}>
          <div className={styles.formContainer}>
            <div className={styles.headerSection}>
              <h1 className={styles.greeting}>Create Account</h1>
              <p className={styles.subtitle}>Start Your Experience With Us</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.inputGroup}>
                <label htmlFor="signupName">Full Name</label>
                <div className={styles.inputWrapper}>
                  <input
                    id="signupName"
                    type="text"
                    className={styles.inputField}
                    placeholder="Jonh Doe"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="signupEmail">Email</label>
                <div className={styles.inputWrapper}>
                  <input
                    id="signupEmail"
                    type="email"
                    className={styles.inputField}
                    placeholder="john.doe@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="signupPassword">Password</label>
                <div className={styles.inputWrapper}>
                  <input
                    id="signupPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={styles.inputField}
                    placeholder="Password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className={styles.togglePassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Toggle password visibility"
                  >
                    <FeatherIcon name={showPassword ? 'eye' : 'eye-off'} size={16} />
                  </button>
                </div>
              </div>

              <div className={styles.formActions}>
                <label className={styles.rememberMe}>
                  <input type="checkbox" />
                  <span>Remember me</span>
                </label>
              </div>

              <button type="submit" className={styles.btnSubmit} disabled={submitting}>
                {submitting ? 'Creating account...' : 'Sign Up'}
              </button>
              {error && <p className={styles.errorText}>{error}</p>}
            </form>

            <div className={styles.divider}>
              <span className={styles.dividerText}>Or sign up with :</span>
            </div>

            <div className={styles.socialLogin}>
              <button type="button" className={styles.socialBtn} aria-label="Apple">
                <svg className={styles.iconApple} width="24" height="24" viewBox="0 0 384 512">
                  <path
                    fill="currentColor"
                    d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"
                  />
                </svg>
              </button>
              <button type="button" className={styles.socialBtn} aria-label="Google">
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              </button>
              <button type="button" className={styles.socialBtn} aria-label="Facebook">
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <path
                    fill="#1877F2"
                    d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
                  />
                </svg>
              </button>
            </div>

            <p className={styles.signupText}>
              Already have an account? <Link href="/login">Sign In</Link>
            </p>
          </div>
        </div>

        <div className={styles.rightPanelImg}>
          <div className={styles.quoteWrapper}>
            <h2 className={styles.quoteText}>
              &quot;Sweat on shoelaces is proof of hard work.&quot;
            </h2>
            <p className={styles.quoteAuthor}>Jane Doe</p>
            <p className={styles.quoteRole}>Professional Hiker</p>
          </div>
        </div>
      </div>
    </div>
  );
}

