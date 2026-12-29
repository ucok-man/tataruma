import { buildApp } from "./app.ts";
import { ConfigError, loadConfig, type Config } from "./config.ts";

const config = readConfigOrExit();
const app = buildApp({ ...config, logger: true });

try {
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.fatal({ err: error }, "App gagal menyala");
  process.exit(1);
}

function readConfigOrExit(): Config {
  try {
    return loadConfig(process.env);
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    console.error(error.message);
    process.exit(1);
  }
}
