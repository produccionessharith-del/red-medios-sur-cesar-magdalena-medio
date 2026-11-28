"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ArrowUpRight, Search, Radio } from "lucide-react";
const links=[["Inicio","/"],["Institucional","/nosotros"],["Sala de prensa","/noticias"],["Medios","/medios"],["Municipios","/municipios"],["Radio","/radio"],["Televisión","/television"],["Multimedia","/videos"]];
export default function SiteHeader(){
 const [open,setOpen]=useState(false);
 return <><div className="gov-strip"><div className="site-container gov-strip-inner"><span>RED REGIONAL DE MEDIOS DE COMUNICACIÓN</span><span>SUR DEL CESAR Y MAGDALENA MEDIO · COLOMBIA</span><Link href="/contacto">Contacto <ArrowUpRight size={12}/></Link></div></div>
 <header className="site-header"><div className="site-container header-inner"><Link href="/" className="site-brand" onClick={()=>setOpen(false)}><img src="/logo-red-regional.png" alt="Red Regional de Medios"/><span><b>RED REGIONAL DE MEDIOS</b><small>SUR DEL CESAR · MAGDALENA MEDIO</small></span></Link><div className="header-tools"><span className="header-platform-label"><Radio size={14}/> PLATAFORMA MULTIMEDIA REGIONAL</span><Link href="/medios" className="header-directory">Directorio <Search size={15}/></Link></div><button className="mobile-toggle" aria-label={open?"Cerrar menú":"Abrir menú"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div><div className="nav-shell"><nav className={open?"site-container main-nav nav-open":"site-container main-nav"}>{links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="nav-join" href="/contacto" onClick={()=>setOpen(false)}>Vincular mi medio <ArrowUpRight size={15}/></Link></nav></div></header></>;
}
