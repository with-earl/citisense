import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@core/context/AuthContext.jsx';
import { markSignupAgreementAccepted } from '@core/services/auth.js';
import { POLICY_UPDATED, PrivacyPolicyText, UserAgreementText } from '../../components/LegalText/LegalText.jsx';
import styles from './AgreementPage.module.css';

export default function AgreementPage() {
  const router = useRouter();
  const { handleSignUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [readOnly, setReadOnly] = useState(false);

  useEffect(() => {
    const pendingEmail = window.sessionStorage.getItem('citisense:pending_signup_email') ?? '';
    const pendingPassword = window.sessionStorage.getItem('citisense:pending_signup_password') ?? '';
    const emailVerified = window.sessionStorage.getItem('citisense:signup_email_verified') === 'true';
    const passwordCreated = window.sessionStorage.getItem('citisense:signup_password_created') === 'true';

    // Opened from Settings or the footer: show the documents to read, not the sign-up step.
    if (!pendingEmail) {
      setReadOnly(true);
      return;
    }

    if (!emailVerified) {
      router.replace('/');
      return;
    }

    if (!passwordCreated && !pendingPassword) {
      router.replace('/create-password');
      return;
    }

    setEmail(pendingEmail);
    setPassword(pendingPassword);
  }, [router]);

  async function submit(event) {
    event.preventDefault();
    setError('');

    if (!accepted) {
      setError('Please agree with Privacy Policy and User Agreement before continuing.');
      return;
    }

    setBusy(true);
    try {
      if (password) {
        await handleSignUp(email, password);
      } else {
        await markSignupAgreementAccepted();
      }
      window.sessionStorage.removeItem('citisense:pending_signup_email');
      window.sessionStorage.removeItem('citisense:pending_signup_password');
      window.sessionStorage.removeItem('citisense:signup_email_verified');
      window.sessionStorage.removeItem('citisense:signup_password_created');
      router.replace('/setup');
    } catch (err) {
      setError(err.message ?? 'Unable to create account.');
      setBusy(false);
    }
  }

  if (readOnly) {
    return (
      <div className={styles.page}>
        <div className={styles.stickyBar}>
          <h1 className={styles.pageTitle}>Privacy policy and user agreement</h1>
        </div>
        <div className={styles.reading}>
          <PolicyText />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.stickyBar}>
        <h1 className={styles.pageTitle}>Review account agreement</h1>
      </div>

      <div className={styles.body}>
        <aside className={styles.previewWrap}>
          <span className={styles.previewStep}>3. Agreement</span>
          <div className={styles.previewMark}>CS</div>
          <span className={styles.previewName}>Almost ready</span>
          <span className={styles.previewUsername}>{email || 'email'}</span>
        </aside>

        <form className={styles.form} onSubmit={submit}>
          <div className={styles.stepHeader}>
            <span className={styles.stepNo}>4. Consent</span>
            <div>
              <div className={styles.stepTitle}>Privacy policy and user agreement</div>
              <div className={styles.stepSub}>Please review the basic account rules before setup.</div>
            </div>
          </div>

          <PolicyText />

          <label className={styles.agreeRow}>
            <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
            <span>I agree to the privacy policy and user agreement</span>
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button className={styles.submitBtn} type="submit" disabled={busy || !accepted}>
            {busy ? 'Creating account...' : 'Continue to setup'}
          </button>
        </form>
      </div>
    </div>
  );
}

function PolicyText() {
  return (
    <div className={styles.policy}>
      <p className={styles.updated}>{POLICY_UPDATED}</p>
      <section id="privacy" aria-labelledby="privacy-title">
        <h2 id="privacy-title">Privacy policy</h2>
        <PrivacyPolicyText />
      </section>
      <section id="terms" aria-labelledby="terms-title">
        <h2 id="terms-title">User agreement</h2>
        <UserAgreementText />
      </section>
    </div>
  );
}
