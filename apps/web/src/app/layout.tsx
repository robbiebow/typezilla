import Link from 'next/link';
import type { ReactNode } from 'react';
import { logoutAction, stopImpersonatingAction } from '../lib/actions';
import { currentUser } from '../lib/api';
import './globals.css';

export const metadata = { title: 'Bugzilla' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <Link href="/bugs">Bugs</Link>
          {user ? (
            <>
              <Link href="/bugs/new">New bug</Link>
              <Link href="/profile">Profile</Link>
              <Link href="/saved-searches">Saved searches</Link>
              <Link href="/admin/products">Products</Link>
              <Link href="/admin/flag-types">Flag types</Link>
              <Link href="/admin/keywords">Keywords</Link>
              <Link href="/admin/custom-fields">Custom fields</Link>
              <Link href="/admin/users">Users</Link>
              <span className="spacer" />
              <span>{user.email}</span>
              <form action={logoutAction}>
                <button type="submit">Log out</button>
              </form>
            </>
          ) : (
            <>
              <span className="spacer" />
              <Link href="/login">Log in</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </nav>
        {user?.impersonatedBy ? (
          <div role="status" className="impersonation-banner">
            Impersonating {user.email}{' '}
            <form action={stopImpersonatingAction}>
              <button type="submit">Stop impersonating</button>
            </form>
          </div>
        ) : null}
        <main>{children}</main>
      </body>
    </html>
  );
}
