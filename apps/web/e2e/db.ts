import { createConnection } from 'mysql2/promise';

/** Reads the activation token for an email straight from the e2e database. */
export async function getActivationToken(email: string): Promise<string> {
  const conn = await createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
  try {
    const [rows] = await conn.query(
      `SELECT t.token FROM ActivationToken t JOIN User u ON u.id = t.userId
       WHERE u.email = ? ORDER BY t.id DESC LIMIT 1`,
      [email],
    );
    const row = (rows as { token: string }[])[0];
    if (!row) throw new Error(`no activation token for ${email}`);
    return row.token;
  } finally {
    await conn.end();
  }
}
