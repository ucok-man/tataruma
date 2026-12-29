import pg from "pg";

/**
 * Pool sengaja tidak punya batas waktu tunggu koneksi. Kelemahan ini tercatat
 * di spec initial state dan baru dibereskan di bab 7.
 */
export function createPool(options: { databaseUrl: string; dbPoolMax: number }): pg.Pool {
  return new pg.Pool({ connectionString: options.databaseUrl, max: options.dbPoolMax });
}

/**
 * Satu koneksi khusus untuk pengecekan siap, di luar pool utama. Dengan begitu
 * pengecekan punya batas waktu sendiri, dan pool yang penuh tidak disangka
 * database mati. Koneksi yang macet dibuang, jadi app siap lagi setelah database pulih.
 */
export function createReadinessPool(databaseUrl: string): pg.Pool {
  return new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    connectionTimeoutMillis: 2000,
    query_timeout: 2000,
  });
}
