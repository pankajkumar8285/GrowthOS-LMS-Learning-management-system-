
import { Helmet } from "react-helmet-async";

const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  "https://growthos-lms.vercel.app"
).replace(/\/$/, "");

export default function SEO({
  title = "Online Learning Management System",
  description = "Explore courses and develop new skills with GrowthOS LMS.",
  path = window.location.pathname,
  canonical: canonicalPath,
  image = "/og-image.png",
  type = "website",
  noIndex = false,
  schema,
  structuredData,
}) {
  const fullTitle = `${title} | Skill OS`;
  const canonical = new URL(canonicalPath || path, SITE_URL).href;
  const imageUrl = new URL(image, SITE_URL).href;

  return (
    <Helmet>
      <title>{fullTitle}</title>

      <meta name="description" content={description} />

      <meta
        name="robots"
        content={noIndex ? "noindex, follow" : "index, follow"}
      />

      <link rel="canonical" href={canonical} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:type" content={type} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {(structuredData || schema) && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData || schema).replace(/</g, "\\u003c")}
        </script>
      )}
    </Helmet>
  );
}
