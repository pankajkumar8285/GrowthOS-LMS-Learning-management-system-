import { Course } from "../models/courses.model.js";
import { asynchandler } from "../utils/asyncHandler.js";
export const sitemap = asynchandler(async (_req, res) => {
  const site = new URL(process.env.SITE_URL).origin;
  const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const courses = await Course.find({isPublished:true}).select("_id updatedAt").lean();
  const urls = ["/", "/about", "/contact", "/allcourses"].map(path => `<url><loc>${escape(site+path)}</loc></url>`);
  for (const c of courses) urls.push(`<url><loc>${escape(site+"/viewcourse/"+c._id)}</loc><lastmod>${c.updatedAt.toISOString()}</lastmod></url>`);
  res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`);
});
