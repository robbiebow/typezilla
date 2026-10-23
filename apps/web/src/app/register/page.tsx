import { registerAction } from '../../lib/actions';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  if (await firstParam(searchParams, 'sent')) {
    return (
      <>
        <h1>Register</h1>
        <p>Please check email for an activation link.</p>
      </>
    );
  }
  return (
    <>
      <h1>Register</h1>
      <ErrorAlert message={error} />
      <form action={registerAction} className="stack">
        <label>Email <input name="email" type="email" required /></label>
        <label>Password <input name="password" type="password" required minLength={8} /></label>
        <button type="submit">Register</button>
      </form>
    </>
  );
}
