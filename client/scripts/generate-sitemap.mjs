import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const sitemapUrl =
  "https://ms-punjabi-dryfruits-backend.onrender.com/sitemap.xml";

const publicDir = join(process.cwd(), "public");
const sitemapPath = join(publicDir, "sitemap.xml");

async function generateSitemap() {
  console.log("Fetching dynamic sitemap from backend...");

  const response = await fetch(sitemapUrl, {
    signal: AbortSignal.timeout(120000),
  });

  if (!response.ok) {
    throw new Error(`Sitemap request failed: HTTP ${response.status}`);
  }

  const xml = await response.text();

  if (
    !xml.trim().startsWith("<?xml") ||
    !xml.includes("<urlset") ||
    !xml.includes("</urlset>")
  ) {
    throw new Error("Backend did not return a valid sitemap XML document.");
  }

  await mkdir(publicDir, { recursive: true });
  await writeFile(sitemapPath, xml, "utf8");

  const urlCount = (xml.match(/<url>/g) || []).length;

  console.log(`Sitemap generated successfully: ${sitemapPath}`);
  console.log(`Total URLs: ${urlCount}`);
}

generateSitemap().catch((error) => {
  console.error("Sitemap generation failed:", error);
  process.exit(1);
});
