import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import chatRouter from "./api/chat.routes.js";
import { initializeVectorStore } from "./services/vectorStore.js";

// Load environment configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Initialize RAG database embeddings during startup boot
initializeVectorStore();

// Mount decoupled chat API routes
app.use("/api/chat", chatRouter);

// Set up Vite dev server or static hosting
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Mounting Vite Dev Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Serving static production files from dist/...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Web application active on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[Server] Critical startup failure:", err);
});
