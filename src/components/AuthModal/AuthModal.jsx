import { useEffect, useRef, useState } from 'react';
import { IconBack, IconClose, IconEmail, IconHidePassword, IconPassword, IconShowPassword, IconSuccess } from '@/components/ui/icons.js';
import { useRouter } from 'next/navigation';
import { useAuth } from '@core/context/AuthContext.jsx';
import { consumeAuthModalFlash, resetPassword, sendSignupOtp } from '@core/services/auth.js';
import Dialog from '../ui/Dialog.jsx';
import { POLICY_UPDATED, PrivacyPolicyText, UserAgreementText } from '../LegalText/LegalText.jsx';
import styles from './AuthModal.module.css';

const OTP_DURATION_SECONDS = 5 * 60;

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  );
}

function ModalHeader({ onClose }) {
  return (
    <div className={styles.header}>
      <div className={styles.brandLockup}>
        <div className={styles.brandMark}>citisense</div>
        <div className={styles.brandSub}>Citizen feedback platform</div>
      </div>
      <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
        <IconClose size={20} />
      </button>
    </div>
  );
}

// One auth flow, two presentations (design-audit §11.3): a 440 px dialog when an
// action needs an account (full screen on phones), or the /auth page itself.
function Frame({ page, children, className = '', onClose, label }) {
  if (page) {
    return (
      <main className={styles.page}>
        <div className={`${styles.pageCard} ${className}`.trim()}>
          <h1 className="visually-hidden">{label}</h1>
          {children}
        </div>
      </main>
    );
  }
  return (
    <Dialog
      onClose={onClose}
      overlayClassName={styles.overlay}
      className={`${styles.modal} ${className}`.trim()}
      label={label}
    >
      {children}
    </Dialog>
  );
}

export default function AuthModal({ presentation = 'dialog', initialTab }) {
  const router = useRouter();
  const {
    modalOpen,
    modalMessage,
    modalTab,
    handleSignIn,
    handleVerifySignupOtp,
    handleGoogleSignIn,
    closeModal: closeDialog,
    continueAsGuest,
    openModal,
    isAuthenticated,
  } = useAuth();
  const isPage = presentation === 'page';
  const active = isPage || modalOpen;
  const closeModal = isPage ? () => router.push('/') : closeDialog;

  const [tab, setTab] = useState('login');
  const [view, setView] = useState('main');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState(Array(6).fill(''));
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(OTP_DURATION_SECONDS);
  const [showPassword, setShowPassword] = useState(false);
  const [legalView, setLegalView] = useState(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const otpRefs = useRef([]);

  const isCreate = tab === 'create';

  useEffect(() => {
    if (isPage && isAuthenticated) router.replace('/feed');
  }, [isAuthenticated, isPage, router]);

  useEffect(() => {
    if (active) {
      setTab((isPage ? initialTab : modalTab) ?? 'login');
      setView('main');
      setEmail('');
      setPassword('');
      setOtpCode(Array(6).fill(''));
      setOtpSecondsLeft(OTP_DURATION_SECONDS);
      setShowPassword(false);
      setLegalView(null);
      setAcceptedTerms(false);
      setError(modalMessage ?? '');
      setBusy(false);
      setGoogleBusy(false);
    }
  }, [active, initialTab, isPage, modalMessage, modalTab]);

  useEffect(() => {
    if (active) return;

    const flash = consumeAuthModalFlash();
    if (!flash?.message) return;
    openModal(flash.tab ?? 'login', flash.message);
  }, [active, openModal]);


  useEffect(() => {
    if (view !== 'otp' || otpSecondsLeft <= 0) return undefined;

    const timer = window.setInterval(() => {
      setOtpSecondsLeft(seconds => Math.max(seconds - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [otpSecondsLeft, view]);

  useEffect(() => {
    if (!active) return;

    if (view === 'otp') {
      otpRefs.current[0]?.focus();
      return;
    }

    if (view === 'forgot' || view === 'forgotSent') {
      emailRef.current?.focus();
      return;
    }

    if (tab === 'login') {
      emailRef.current?.focus();
      return;
    }

    emailRef.current?.focus();
  }, [active, tab, view]);

  if (!active) return null;

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (isCreate && !acceptedTerms) {
      setError('Please accept the User Agreement and Privacy Policy.');
      return;
    }

    if (isCreate) {
      setBusy(true);
      try {
        window.sessionStorage.setItem('citisense:pending_signup_email', email.trim());
        await sendSignupOtp(email.trim());
        setOtpSecondsLeft(OTP_DURATION_SECONDS);
        setView('otp');
        setBusy(false);
      } catch (err) {
        setError(err.message ?? 'Unable to send verification code.');
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      await handleSignIn(email, password);
    } catch (err) {
      setError(err.message ?? 'Something went wrong.');
      setBusy(false);
    }
  }

  async function submitOtp(e) {
    e.preventDefault();
    setError('');

    const cleanCode = otpCode.join('');
    if (otpSecondsLeft <= 0) {
      setError('This code has expired. Please resend a new code.');
      return;
    }

    if (cleanCode.length !== 6) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }

    setBusy(true);
    try {
      await handleVerifySignupOtp(email.trim(), cleanCode);
      window.sessionStorage.setItem('citisense:signup_email_verified', 'true');
      window.sessionStorage.setItem('citisense:signup_password_created', 'false');
      closeModal();
      router.push('/create-password');
    } catch (err) {
      setError(err.message ?? 'Unable to verify the code.');
      setBusy(false);
    }
  }

  async function resendOtp() {
    setError('');
    setBusy(true);
    try {
      await sendSignupOtp(email.trim());
      setOtpCode(Array(6).fill(''));
      setOtpSecondsLeft(OTP_DURATION_SECONDS);
    } catch (err) {
      setError(err.message ?? 'Unable to resend the code.');
    } finally {
      setBusy(false);
    }
  }

  async function submitForgot(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await resetPassword(email);
      setView('forgotSent');
    } catch (err) {
      setError(err.message ?? 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  async function submitGoogle() {
    setError('');
    if (isCreate && !acceptedTerms) {
      setError('Please accept the User Agreement and Privacy Policy.');
      return;
    }

    setGoogleBusy(true);
    try {
      await handleGoogleSignIn({
        intent: isCreate ? 'signup' : 'login',
        acceptedTerms,
      });
    } catch (err) {
      setError(err.message ?? 'Unable to continue with Google.');
      setGoogleBusy(false);
    }
  }

  function switchTab(nextTab) {
    setTab(nextTab);
    setError('');
    setView('main');
    setPassword('');
    setOtpCode(Array(6).fill(''));
    setOtpSecondsLeft(OTP_DURATION_SECONDS);
    setShowPassword(false);
  }

  function updateOtpDigit(index, value) {
    const digits = value.replace(/\D/g, '').slice(0, 6).split('');
    if (digits.length > 1) {
      const nextCode = Array(6).fill('');
      digits.forEach((digit, digitIndex) => {
        if (index + digitIndex < 6) nextCode[index + digitIndex] = digit;
      });
      setOtpCode(nextCode);
      document.getElementById(`signup-otp-${Math.min(index + digits.length, 5)}`)?.focus();
      return;
    }

    setOtpCode(current => {
      const nextCode = [...current];
      nextCode[index] = digits[0] ?? '';
      return nextCode;
    });

    if (digits[0] && index < 5) {
      document.getElementById(`signup-otp-${index + 1}`)?.focus();
    }
  }

  function handleOtpKeyDown(index, event) {
    if (event.key === 'Backspace' && !otpCode[index] && index > 0) {
      document.getElementById(`signup-otp-${index - 1}`)?.focus();
    }
  }

  function handleOtpPaste(index, event) {
    event.preventDefault();
    updateOtpDigit(index, event.clipboardData.getData('text'));
  }

  function formatOtpTimer(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  if (legalView) {
    const isTerms = legalView === 'terms';
    return (
      <Frame page={isPage} onClose={closeModal} className={styles.legalModal} label={isTerms ? 'User agreement' : 'Privacy policy'}>
          <ModalHeader onClose={closeModal} />

          <button className={styles.backBtn} onClick={() => setLegalView(null)}>
            <IconBack size={16} />
            <span>Back to sign up</span>
          </button>

          <div className={styles.legalDoc}>
            <h2>{isTerms ? 'User agreement' : 'Privacy policy'}</h2>
            <p className={styles.legalUpdated}>{POLICY_UPDATED}</p>

            {isTerms ? <UserAgreementText /> : <PrivacyPolicyText />}
          </div>
      </Frame>
    );
  }

  if (view === 'forgot' || view === 'forgotSent') {
    return (
        <Frame page={isPage} onClose={closeModal} label="Reset password">
          <ModalHeader onClose={closeModal} />

          <div className={styles.backRow}>
            <button className={styles.iconBackBtn} onClick={() => { setView('main'); setError(''); }} aria-label="Back to login">
              <IconBack size={16} />
            </button>
            <h2 className={styles.pageTitle}>Reset your password</h2>
          </div>

          {view === 'forgotSent' ? (
            <div className={styles.forgotSent}>
              <div className={styles.successIcon}>
                <IconEmail size={24} />
              </div>
              <p className={styles.forgotSentTitle}>Check your email</p>
              <p className={styles.forgotSentSub}>
                We sent a password reset link to <strong>{email}</strong>. Follow it to set a new password.
              </p>
            </div>
          ) : (
            <>
              <p className={styles.forgotSub}>Enter your account email and we'll send a secure reset link.</p>
              <form className={styles.form} onSubmit={submitForgot}>
                <label className={styles.fieldGroup}>
                  <span className={styles.label}>Email address</span>
                  <span className={styles.inputWrap}>
                    <IconEmail size={16} />
                    <input
                      className={styles.field}
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      ref={emailRef}
                      required
                    />
                  </span>
                </label>
                {error && <p className={styles.error}>{error}</p>}
                <button className={styles.submitBtn} type="submit" disabled={busy}>
                  {busy ? 'Sending...' : 'Send reset link'}
                </button>
              </form>
            </>
          )}
        </Frame>
    );
  }

  if (view === 'otp') {
    return (
        <Frame page={isPage} onClose={closeModal} label="Verify your email">
          <ModalHeader onClose={closeModal} />

          <div className={styles.backRow}>
            <button
              className={styles.iconBackBtn}
              onClick={() => { setView('main'); setError(''); setOtpCode(Array(6).fill('')); }}
              aria-label="Back to sign up"
            >
              <IconBack size={16} />
            </button>
            <h2 className={styles.pageTitle}>Verify your email</h2>
          </div>

          <div className={styles.otpIntro}>
            <p className={styles.forgotSub}>
              Enter the 6-digit code sent to <strong>{email}</strong>.
            </p>
            <p className={styles.otpTimer}>Code expires in {formatOtpTimer(otpSecondsLeft)}</p>
          </div>

          <form className={styles.form} onSubmit={submitOtp}>
            <label className={styles.fieldGroup}>
              <span className={styles.label}>Email OTP</span>
              <span className={styles.otpRow}>
                {otpCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`signup-otp-${index}`}
                    className={styles.otpDigit}
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    aria-label={`OTP digit ${index + 1}`}
                    value={digit}
                    onChange={e => updateOtpDigit(index, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(index, e)}
                    onPaste={e => handleOtpPaste(index, e)}
                    ref={node => {
                      otpRefs.current[index] = node;
                    }}
                    required
                  />
                ))}
              </span>
            </label>

            {error && <p className={styles.error}>{error}</p>}

            <button className={styles.submitBtn} type="submit" disabled={busy}>
              {busy ? 'Verifying...' : 'Verify email'}
            </button>
          </form>

          <button className={styles.resendCodeBtn} type="button" onClick={resendOtp} disabled={busy}>
            {otpSecondsLeft <= 0 ? 'Send new code' : 'Resend code'}
          </button>
        </Frame>
    );
  }

  return (
      <Frame page={isPage} onClose={closeModal} label="Log in or sign up">
        <ModalHeader onClose={closeModal} />



        <div className={styles.tabs}>
          <button type="button" className={`${styles.tabBtn} ${tab === 'login' ? styles.active : ''}`} onClick={() => switchTab('login')}>
            Log in
          </button>
          <button type="button" className={`${styles.tabBtn} ${tab === 'create' ? styles.active : ''}`} onClick={() => switchTab('create')}>
            Sign up
          </button>
        </div>

        <form className={styles.form} onSubmit={submit}>
          <label className={styles.fieldGroup}>
            <span className={styles.label}>{tab === 'login' ? 'Email or username' : 'Email address'}</span>
            <span className={styles.inputWrap}>
              <IconEmail size={16} />
              <input
                className={styles.field}
                type={tab === 'login' || isCreate ? 'text' : 'email'}
                placeholder={tab === 'login' ? 'Email or username' : 'you@example.com'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                ref={emailRef}
                required
              />
            </span>
          </label>

          {isCreate && (
            <div className={styles.termsRow}>
              <input 
                type="checkbox" 
                id="terms" 
                checked={acceptedTerms} 
                onChange={e => setAcceptedTerms(e.target.checked)} 
              />
              <label className={styles.checkboxBox} htmlFor="terms" aria-hidden="true">
                {acceptedTerms && <IconSuccess size={16} />}
              </label>
              <label className={styles.termsText} htmlFor="terms">
                I have read and accept the <button type="button" onClick={() => setLegalView('terms')}>User Agreement</button> and <button type="button" onClick={() => setLegalView('privacy')}>Privacy Policy</button>
              </label>
            </div>
          )}

          {!isCreate && (
            <label className={styles.fieldGroup}>
              <span className={styles.passwordLabelRow}>
                <span className={styles.label}>Password</span>
                {tab === 'login' && (
                  <button type="button" className={styles.forgotLink} onClick={() => { setView('forgot'); setError(''); }}>
                    Forgot password?
                  </button>
                )}
              </span>
              <span className={styles.inputWrap}>
                <IconPassword size={16} />
                <input
                  className={styles.field}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={isCreate ? 'Create a strong password' : 'Enter your password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  ref={passwordRef}
                  required
                />
                <button type="button" className={styles.revealBtn} onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <IconHidePassword size={16} /> : <IconShowPassword size={16} />}
                </button>
              </span>
            </label>
          )}

          {error && <p className={styles.error}>{error}</p>}

          <button 
            className={styles.submitBtn} 
            type="submit" 
            disabled={busy || (isCreate && !acceptedTerms)}
          >
            {busy ? 'Please wait…' : isCreate ? 'Continue' : 'Log in'}
          </button>
        </form>

        <button
          className={styles.googleBtn}
          type="button"
          onClick={submitGoogle}
          disabled={googleBusy}
        >
          <GoogleIcon />
          <span>{googleBusy ? 'Connecting to Google...' : 'Continue with Google'}</span>
        </button>

        <div className={styles.divider}><span>or</span></div>

        <button className={styles.guestBtn} onClick={continueAsGuest}>
          Continue without an account
        </button>
      </Frame>
  );
}
