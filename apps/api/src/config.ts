export interface Config {
  databaseUrl: string;
  dbPoolMax: number;
  host: string;
  port: number;
}

export class ConfigError extends Error {
  override name = "ConfigError";
}

/**
 * Membaca konfigurasi dari environment dan mengumpulkan semua kesalahannya
 * sekaligus. Pesan errornya hanya memuat nama dan aturan pengisian, tidak
 * pernah nilainya, karena nilainya bisa berisi secret.
 */
export function loadConfig(env: NodeJS.ProcessEnv): Config {
  const problems: string[] = [];

  function read<T>(name: string, rule: string, parse: (raw: string) => T | undefined): T {
    const raw = env[name];
    const value = raw ? parse(raw) : undefined;
    if (value === undefined) problems.push(`${name} ${raw ? "tidak valid" : "belum diisi"}: ${rule}`);
    // Nilai kosong tidak pernah sampai ke pemanggil, karena problems melempar error di bawah.
    return value as T;
  }

  const config: Config = {
    databaseUrl: read(
      "DATABASE_URL",
      "alamat PostgreSQL, contoh postgres://user:password@host:5432/nama_database",
      parsePostgresUrl,
    ),
    dbPoolMax: read("DB_POOL_MAX", "jumlah maksimum koneksi database, bilangan bulat 1-1000", (raw) =>
      parseInteger(raw, 1, 1000),
    ),
    host: read("HOST", "alamat tempat app mendengarkan, contoh 0.0.0.0", (raw) => raw),
    port: read("PORT", "port tempat app mendengarkan, bilangan bulat 1-65535", (raw) =>
      parseInteger(raw, 1, 65535),
    ),
  };

  if (problems.length > 0) {
    throw new ConfigError(`Konfigurasi salah:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  }
  return config;
}

function parseInteger(raw: string, min: number, max: number): number | undefined {
  if (!/^\d+$/.test(raw)) return undefined;
  const value = Number(raw);
  return value >= min && value <= max ? value : undefined;
}

/** Diperiksa di sini supaya driver tidak melempar error yang memuat URL beserta passwordnya. */
function parsePostgresUrl(raw: string): string | undefined {
  try {
    const url = new URL(raw);
    for (const part of [url.username, url.password, url.pathname]) decodeURIComponent(part);
    const valid =
      ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname !== "" &&
      url.pathname.length > 1;
    return valid ? raw : undefined;
  } catch {
    return undefined;
  }
}
