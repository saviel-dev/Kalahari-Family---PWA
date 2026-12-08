import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PHASE1_MIGRATION_PATH = path.join(
  __dirname,
  "migrations",
  "001_phase1_core.sql"
);

/**
 * Carga la migración SQL de PostgreSQL sin ejecutarla automáticamente.
 * Su ejecución contra un PostgreSQL real requiere DATABASE_URL, paquete `pg` y autorización explícita.
 */
export function loadPostgresPhase1MigrationSql() {
  return fs.readFileSync(PHASE1_MIGRATION_PATH, "utf8");
}

export async function createPostgresPool(connectionString) {
  if (!connectionString) {
    throw new Error("DATABASE_URL es obligatorio para conectar con PostgreSQL.");
  }
  let pg;
  try {
    pg = await import("pg");
  } catch {
    throw new Error(
      "El controlador `pg` no está instalado todavía. Instálalo y autoriza la migración antes de usar PostgreSQL en vivo."
    );
  }
  const Pool = pg.Pool || pg.default?.Pool;
  return new Pool({ connectionString });
}
