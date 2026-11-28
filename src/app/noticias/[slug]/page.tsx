import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ArrowLeft, CalendarDays } from "lucide-react";
export const revalidate = 60;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ? (process.env.NEXT_PUBLIC_SITE_URL.startsWith("http") ? process.env.NEXT_PUBLIC_SITE_URL : `https://${process.env.NEXT_PUBLIC_SITE_URL}`) : process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
async function getPublishedArticle(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const client = createClient(url, key);
  const { data } = await client.from("articles").select("title,excerpt,cover_image_url,category,municipality,published_at").eq("slug", slug).eq("status", "published").maybeSingle();
  return data;
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const article = await getPublishedArticle(slug);
  if (!article) return { title: "Noticia no encontrada" };
  const description = (article.excerpt || `Lee ${article.title} en la Red Regional de Medios.`).slice(0, 300);
  const image = article.cover_image_url || `${siteUrl}/logo-red-regional.png`;
  const url = `${siteUrl}/noticias/${slug}`;
  return {
    title: article.title, description,
    alternates: { canonical: url },
    openGraph: { type: "article", locale: "es_CO", siteName: "Red Regional de Medios", title: article.title, description, url, images: [{ url: image, width: 1200, height: 630, alt: article.title }] },
    twitter: { card: "summary_large_image", title: article.title, description, images: [image] }
  };
}

export default async function NoticiaDetalle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) notFound();
  const client = createClient(url, key);
  const { data } = await client.from("articles").select("title,excerpt,body,cover_image_url,category,municipality,published_at")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) notFound();
  return <main><SiteHeader/><article className="news-detail site-container"><Link className="inline-link" href="/noticias"><ArrowLeft size={16}/> Volver a noticias</Link>
    <span className="news-meta">{data.category || "REGIONAL"}{data.municipality ? ` · ${data.municipality}` : ""}</span><h1>{data.title}</h1>
    {data.published_at && <p className="news-date"><CalendarDays size={15}/>{new Date(data.published_at).toLocaleDateString("es-CO", {day:"numeric",month:"long",year:"numeric",timeZone:"America/Bogota"})}</p>}
    {data.cover_image_url && <img className="news-detail-cover" src={data.cover_image_url} alt={data.title}/>}
    {data.excerpt && <p className="news-detail-excerpt">{data.excerpt}</p>}
    <div className="news-body">{(data.body || "").split("\n").filter(Boolean).map((paragraph:string,i:number)=><p key={i}>{paragraph}</p>)}</div>
  </article><SiteFooter/></main>;
}
