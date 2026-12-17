import Link from 'next/link';
import type { ReactNode } from 'react';
import { logoutAction } from '../lib/actions';
import { currentUser } from '../lib/api';
import { getLocale, getT } from '../lib/i18n';
import { groupNavItems, navItemsFor } from '../nav/registry';
import { ImpersonationBanner } from './ImpersonationBanner';
import './globals.css';

export const metadata = { title: 'Bugzilla' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const [locale, t, navItems] = await Promise.all([
    getLocale(),
    getT(),
    navItemsFor(Boolean(user), user?.isAdmin === true),
  ]);
  const startItems = navItems.filter((item) => item.align !== 'end');
  const endItems = navItems.filter((item) => item.align === 'end');
  return (
    <html lang={locale}>
      <body>
        <nav className="nav">
          {groupNavItems(startItems).map((bucket) =>
            bucket.group ? (
              <details key={bucket.group} className="nav-group">
                <summary>{t(`nav.group.${bucket.group}`)}</summary>
                <ul className="nav-group-menu">
                  {bucket.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href}>{t(item.labelKey)}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              bucket.items.map((item) => (
                <Link key={item.href} href={item.href}>
                  {t(item.labelKey)}
                </Link>
              ))
            ),
          )}
          <span className="spacer" />
          <form className="quick-search" action="/bugs" method="get">
            <input
              type="search"
              name="q"
              placeholder={t('bugs.list.quickSearch')}
              aria-label={t('bugs.list.quickSearch')}
            />
          </form>
          {user ? (
            <>
              <span>{user.email}</span>
              <form action={logoutAction}>
                <button type="submit">{t('nav.logout')}</button>
              </form>
            </>
          ) : null}
          {endItems.map((item) => (
            <Link key={item.href} href={item.href}>
              {t(item.labelKey)}
            </Link>
          ))}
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
