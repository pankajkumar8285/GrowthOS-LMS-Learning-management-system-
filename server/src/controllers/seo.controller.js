import { Course } from "../models/courses.model.js";
import { asynchandler } from "../utils/asyncHandler.js";

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const sitemap = asynchandler(async (_req, res) => {
  const siteUrl = process.env.SITE_URL;

  if (!siteUrl) {
    return res.status(503).send("SITE_URL is not configured");
  }

  const site = new URL(siteUrl).origin;

  // Public pages
  const staticRoutes = [
    "/",
    "/about",
    "/contact",
    "/allcourses",
    "/alleducators",
  ];

  // Only published courses
  const courses = await Course.find({
    isPublished: true,
  })
    .select("_id updatedAt")
    .sort({ updatedAt: -1 })
    .lean();

  const urls = staticRoutes.map(
    (path) => `
    <url>
      <loc>${escapeXml(site + path)}</loc>
    </url>`
  );

  for (const course of courses) {
    const courseUrl =
      `${site}/viewcourse/${course._id}`;

    const updatedAt = course.updatedAt
      ? new Date(course.updatedAt)
      : null;

    const lastmod =
      updatedAt && !Number.isNaN(updatedAt.getTime())
        ? `<lastmod>${updatedAt.toISOString()}</lastmod>`
        : "";

    urls.push(`
    <url>
      <loc>${escapeXml(courseUrl)}</loc>
      ${lastmod}
    </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.set({
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=300",
  });

  return res.status(200).send(xml);
});