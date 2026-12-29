import pg from "pg";

/**
 * Pool sengaja tidak punya batas waktu tunggu koneksi. Kelemahan ini tercatat
 * di spec initial state dan baru dibereskan di bab 7.
 */
export function createPool(options: { databaseUrl: string; dbPoolMax: number }): pg.Pool {
  return new pg.Pool({ connectionString: options.databaseUrl, max: options.dbPoolMax });
}
