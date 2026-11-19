import Link from 'next/link';
import type { ReactNode } from 'react';
import { logoutAction } from '../lib/actions';
import { currentUser } from '../lib/api';
import { getLocale, getT } from '../lib/i18n';
import { ImpersonationBanner } from './ImpersonationBanner';
import './globals.css';

export const metadata = { title: 'Bugzilla' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  return (
    <html lang={locale}>
      <body>
        <nav className="nav">
          <Link href="/bugs">{t('nav.bugs')}</Link>
          {user ? (
            <>
              <Link href="/bugs/new">{t('nav.newBug')}</Link>
              <Link href="/profile">{t('nav.profile')}</Link>
              <Link href="/saved-searches">{t('nav.savedSearches')}</Link>
              <Link href="/admin/products">{t('admin.products.heading')}</Link>
              <Link href="/admin/flag-types">{t('admin.flagTypes.heading')}</Link>
              <Link href="/admin/keywords">{t('admin.keywords.heading')}</Link>
              <Link href="/admin/custom-fields">{t('admin.customFields.heading')}</Link>
              <Link href="/admin/users">{t('admin.users.heading')}</Link>
              <span className="spacer" />
              <span>{user.email}</span>
              <form action={logoutAction}>
                <button type="submit">{t('nav.logout')}</button>
              </form>
            </>
          ) : (
            <>
              <span className="spacer" />
              <Link href="/login">{t('nav.login')}</Link>
              <Link href="/register">{t('nav.register')}</Link>
            </>
          )}
        </nav>
        {user?.impersonatedBy ? (
          <ImpersonationBanner
            message={t('impersonation.banner', { email: user.email })}
            stopLabel={t('impersonation.stop')}
          />
        ) : null}
        <main>{children}</main>
      </body>
    </html>
  );
}
