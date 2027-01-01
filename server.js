import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { MongoClient } from "mongodb";
import defaults from "./projects.json" with { type: "json" };

export function appFor(read) {
  const app = express();
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { defaultSrc: ["'self'"], upgradeInsecureRequests: null },
      },
    }),
  );
  app.use(
    "/api",
    rateLimit({
      windowMs: 60000,
      limit: 60,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );
  app.get("/api/projects", async (req, res) => {
    try {
      const rows = await read();
      res
        .set("Cache-Control", "public, max-age=120")
        .json(
          rows
            .filter((p) => defaults.some((d) => d.repo === p.repo))
            .map(({ repo, title, description, tags }) => ({
              repo,
              title,
              description,
              tags,
            })),
        );
    } catch {
      res.status(503).json({ error: "Projects unavailable" });
    }
  });
  app.use(express.static("docs", { dotfiles: "deny" }));
  return app;
}
if (import.meta.main) {
  const uri = process.env.MONGODB_URI;
  let read = async () => defaults;
  if (uri) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 3000,
      maxPoolSize: 5,
    });
    const projects = client.db("portfolio").collection("projects");
    read = () =>
      projects
        .find(
          { published: true },
          {
            projection: { _id: 0, title: 1, description: 1, tags: 1, repo: 1 },
            maxTimeMS: 2000,
          },
        )
        .limit(20)
        .toArray();
  }
  appFor(read).listen(Number(process.env.PORT || 3000), "127.0.0.1");
}
