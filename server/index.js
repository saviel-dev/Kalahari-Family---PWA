import { createPhase1Server } from "./app.js";

const PORT = Number(process.env.KALAHARI_API_PORT || 3001);
const instance = createPhase1Server();

instance.server.listen(PORT, "127.0.0.1", () => {
  console.log(`[Kalahari Phase 1 API] escuchando en http://127.0.0.1:${PORT}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await instance.close();
    process.exit(0);
  });
}
