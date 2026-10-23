import { loginAction } from '../../lib/actions';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const activated = await firstParam(searchParams, 'activated');
  return (
    <>
      <h1>Log in</h1>
      {activated && <p>Account activated. You can log in now.</p>}
      <ErrorAlert message={error} />
      <form action={loginAction} className="stack">
        <label>Email <input name="email" type="email" required /></label>
        <label>Password <input name="password" type="password" required /></label>
        <button type="submit">Log in</button>
      </form>
    </>
  );
}
