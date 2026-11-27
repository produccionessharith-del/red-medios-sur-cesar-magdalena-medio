import type { Metadata } from "next";
import "./globals.css";
import "./simple.css";
import "./admin/admin.css";
const siteTitle="Red Regional de Medios | Sur del Cesar y Magdalena Medio";
const siteDescription="Una alianza para unir voces, fortalecer medios y construir región. Conectamos periodistas, comunicadores y medios del Sur del Cesar y el Magdalena Medio.";
export const metadata:Metadata={
 title:{default:siteTitle,template:"%s | Red Regional de Medios"},
 description:siteDescription,
 applicationName:"Red Regional de Medios",
 keywords:["Red Regional de Medios","Sur del Cesar","Magdalena Medio","periodismo regional","medios comunitarios","comunicación"],
 icons:{icon:[{url:"/icon.png",type:"image/png",sizes:"512x512"}],shortcut:"/icon.png",apple:[{url:"/icon.png",sizes:"512x512",type:"image/png"}]},
 openGraph:{title:siteTitle,description:siteDescription,siteName:"Red Regional de Medios",locale:"es_CO",type:"website",images:[{url:"/logo-red-regional.png",width:1536,height:1024,alt:"Red Regional de Medios de Comunicación del Sur del Cesar y el Magdalena Medio"}]},
 twitter:{card:"summary_large_image",title:siteTitle,description:siteDescription,images:["/logo-red-regional.png"]}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="es"><body>{children}</body></html>}
