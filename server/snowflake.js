import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import snowflake from 'snowflake-sdk';

snowflake.configure({ logLevel: 'WARN' });

const REQUIRED = [
  'SNOWFLAKE_ACCOUNT',
  'SNOWFLAKE_USER',
  'SNOWFLAKE_ROLE',
  'SNOWFLAKE_WAREHOUSE',
  'SNOWFLAKE_DATABASE',
  'SNOWFLAKE_SCHEMA',
];

// Hosted (Vercel): the PEM text lives in SNOWFLAKE_PRIVATE_KEY.
// Local: read it from SNOWFLAKE_PRIVATE_KEY_PATH.
function readPrivateKey() {
  if (process.env.SNOWFLAKE_PRIVATE_KEY) {
    return process.env.SNOWFLAKE_PRIVATE_KEY.replace(/\\n/g, '\n');
  }
  const keyPath = process.env.SNOWFLAKE_PRIVATE_KEY_PATH;
  if (!keyPath) throw new Error('Set SNOWFLAKE_PRIVATE_KEY or SNOWFLAKE_PRIVATE_KEY_PATH');
  const resolved = keyPath.startsWith('~')
    ? path.join(os.homedir(), keyPath.slice(1))
    : path.resolve(keyPath);
  // Read into memory only; never copied, logged, or returned to a client.
  return fs.readFileSync(resolved, 'utf8');
}

let connectionPromise = null;

function connect() {
  const missing = REQUIRED.filter((k) => !process.env[k]);
  if (missing.length) {
    return Promise.reject(new Error(`Missing env vars: ${missing.join(', ')}`));
  }

  const connection = snowflake.createConnection({
    account: process.env.SNOWFLAKE_ACCOUNT,
    username: process.env.SNOWFLAKE_USER,
    role: process.env.SNOWFLAKE_ROLE,
    warehouse: process.env.SNOWFLAKE_WAREHOUSE,
    database: process.env.SNOWFLAKE_DATABASE,
    schema: process.env.SNOWFLAKE_SCHEMA,
    authenticator: 'SNOWFLAKE_JWT',
    privateKey: readPrivateKey(),
    clientSessionKeepAlive: true,
  });

  return new Promise((resolve, reject) => {
    connection.connect((err, conn) => (err ? reject(err) : resolve(conn)));
  });
}

async function getConnection() {
  if (!connectionPromise) {
    // Reset on failure so the next request retries instead of reusing a dead promise.
    connectionPromise = connect().catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }
  const conn = await connectionPromise;
  if (!conn.isUp()) {
    connectionPromise = null;
    return getConnection();
  }
  return conn;
}

export async function query(sqlText) {
  const conn = await getConnection();
  return new Promise((resolve, reject) => {
    conn.execute({
      sqlText,
      complete: (err, _stmt, rows) => (err ? reject(err) : resolve(rows)),
    });
  });
}
