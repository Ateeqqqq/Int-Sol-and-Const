import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.interiorsolutionsho.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/cost-estimator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
    { path: "/projects/aparna-luxor", changeFrequency: "monthly", priority: 0.8 },
    { path: "/projects/aparna-bion", changeFrequency: "monthly", priority: 0.8 },
    {
      path: "/projects/aparna-zicon-sarovar",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { path: "/projects/villa", changeFrequency: "monthly", priority: 0.8 },
    { path: "/projects/aparna-zenon", changeFrequency: "monthly", priority: 0.8 },
    {
      path: "/projects/aparna-cyber-heights",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      path: "/projects/lansum-eldorado",
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  return routes.map((route) => ({
    url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
