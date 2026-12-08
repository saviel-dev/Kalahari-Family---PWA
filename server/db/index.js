import path from "node:path";
import { FirestoreStore } from "./firestoreAdapter.js";
import { SqliteStore } from "./sqliteAdapter.js";

/**
 * Usa SQLite solo cuando se proporciona una ruta explícita (pruebas locales).
 * La persistencia normal de la API se realiza en Cloud Firestore.
 */
export function createStore({ dbPath } = {}) {
  if (dbPath) {
    return new SqliteStore(dbPath);
  }
  if (process.env.KALAHARI_DATABASE === "sqlite") {
    const target = path.resolve(
      process.cwd(),
      ".kalahari-data",
      "kalahari-phase1.sqlite"
    );
    return new SqliteStore(target);
  }
  return new FirestoreStore();
}
