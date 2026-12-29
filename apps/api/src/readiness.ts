import type { Pool } from "pg";

const TIMEOUT_MS = 2000;

/**
 * Membuat fungsi yang gagal kalau database tidak menjawab dalam 2 detik.
 * Pengecekan yang datang bersamaan berbagi satu query, jadi health check
 * memakai paling banyak satu koneksi walau pool sedang penuh.
 */
export function createReadinessCheck(pool: Pool): () => Promise<void> {
  let inFlight: Promise<unknown> | undefined;

  return async () => {
    // query_timeout membuang koneksi yang macet, supaya pengecekan berikutnya memakai koneksi baru.
    const query = { text: "SELECT 1", query_timeout: TIMEOUT_MS };
    inFlight ??= pool.query(query).finally(() => (inFlight = undefined));
    await withTimeout(inFlight);
  };
}

async function withTimeout(work: Promise<unknown>): Promise<void> {
  const { promise: timeout, reject } = Promise.withResolvers<never>();
  const timer = setTimeout(
    () => reject(new Error(`Database tidak menjawab dalam ${TIMEOUT_MS} ms`)),
    TIMEOUT_MS,
  );
  try {
    await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
