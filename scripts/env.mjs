// Loads settings the way Next does: .env.local wins over .env, and a missing file is not mentioned.
import { existsSync } from "node:fs";

for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
