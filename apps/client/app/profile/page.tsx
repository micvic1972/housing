import Link from "next/link";
import { isAuthenticationDisabled } from "../lib/clerk-config";
import { isClientClerkConfigured } from "../lib/clerk-server-config";
import { isLocalDemoModeEnabled } from "../lib/demo-mode";
import ProfileContent from "./ProfileContent";
import styles from "./page.module.css";

export default function ProfilePage() {
  if (isAuthenticationDisabled()) {
    return (
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Your space</p>
          <h1>Profile temporarily unavailable</h1>
          <p>
            Student accounts are unavailable while authentication is disabled.
          </p>
        </header>
        <section className={styles.message} role="status">
          <Link href="/">Continue browsing accommodation</Link>
        </section>
      </main>
    );
  }

  if (isLocalDemoModeEnabled()) {
    return (
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Your space</p>
          <h1>Demo profile</h1>
        </header>
        <section className={styles.message} role="status">
          <p>Local demo mode is active for the student account.</p>
          <p>Demo user: demo-student</p>
          <Link href="/">Return home</Link>
        </section>
      </main>
    );
  }

  if (!isClientClerkConfigured()) {
    return (
      <main className={styles.page}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Your space</p>
          <h1>Profile</h1>
          <p>Account details are unavailable until sign-in is configured.</p>
        </header>
        <section className={styles.message} role="status">
          <p>Set up Clerk to view an authenticated student profile.</p>
          <Link href="/sign-in">Go to sign in</Link>
        </section>
      </main>
    );
  }

  return <ProfileContent />;
}
