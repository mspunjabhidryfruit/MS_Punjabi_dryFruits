import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { sanitize } from "./middleware/security.js";
import { notFound, errorHandler } from "./middleware/error.js";
import routes from "./routes/index.js";

import { Product } from "./models/Product.js";
import { Category } from "./models/Category.js";
import { BlogPost } from "./models/BlogPost.js";

const app = express();
app.set("trust proxy", 1); // Render sits behind a proxy
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: (origin, cb) =>
      !origin || env.clientUrls.includes(origin)
        ? cb(null, true)
        : cb(new Error("Origin not allowed by CORS")),
    credentials: true,
  }),
);
app.use(compression());
if (!env.isProd) app.use(morgan("dev"));
app.use(express.json({ limit: "200kb" }));
app.use(sanitize);
app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please slow down.",
    },
  }),
);
app.use("/api", routes);
app.get("/", (_req, res) =>
  res.json({ success: true, data: { name: "MS Punjabi Dry Fruits API" } }),
);

// Dynamic XML Sitemap
app.get("/sitemap.xml", async (_req, res, next) => {
  try {
    const baseUrl = "https://www.mspunjabhidryfruit.com";

    const [products, categories, blogs] = await Promise.all([
      Product.find({ visible: true }).select("slug updatedAt").lean(),

      Category.find({ active: true }).select("slug updatedAt").lean(),

      BlogPost.find({ active: true })
        .select("slug updatedAt publishedAt")
        .lean(),
    ]);

    const urls = [
      "/",
      "/products",
      "/about",
      "/contact",
      "/blog",
      "/policy/privacy",
      "/policy/terms",
      "/policy/refund",
      "/policy/shipping",
      "/policy/manufacturing",

      ...products.map((p) => `/products/${p.slug}`),
      ...categories.map((c) => `/category/${c.slug}`),
      ...blogs.map((b) => `/blog/${b.slug}`),
    ];

    const escapeXml = (value) =>
      String(value).replace(
        /[<>&'"]/g,
        (char) =>
          ({
            "<": "&lt;",
            ">": "&gt;",
            "&": "&amp;",
            "'": "&apos;",
            '"': "&quot;",
          })[char],
      );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `
  <url>
    <loc>${escapeXml(baseUrl + url)}</loc>
  </url>`,
  )
  .join("")}
</urlset>`;

    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (error) {
    next(error);
  }
});
app.use(notFound);
app.use(errorHandler);
export default app;
