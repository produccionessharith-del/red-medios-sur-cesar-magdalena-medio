import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function SiteFooter(){return <footer className="site-footer"><div className="site-container footer-main">
 <div className="footer-about"><Link href="/" className="site-brand footer-brand"><img src="/logo-red-regional.png" alt=""/><span><b>RED REGIONAL DE MEDIOS</b><small>SUR DEL CESAR Y MAGDALENA MEDIO</small></span></Link><p>Una alianza para unir voces, fortalecer medios y construir región.</p></div>
 <div><h3>Explora</h3><Link href="/nosotros">Nuestra identidad</Link><Link href="/medios">Medios asociados</Link><Link href="/noticias">Actualidad regional</Link><Link href="/municipios">Nuestro territorio</Link></div>
 <div><h3>Contenidos</h3><Link href="/radio">Radio en vivo</Link><Link href="/television">Televisión en vivo</Link><Link href="/videos">Programas y videos</Link><Link href="/contacto">Vinculación</Link></div>
 <div className="footer-invite"><span className="eyebrow">UNA SOLA REGIÓN, MUCHAS VOCES</span><h3>Tu voz fortalece<br/>nuestra región.</h3><Link className="footer-cta" href="/contacto">Conoce cómo participar <ArrowUpRight size={16}/></Link></div>
 </div><div className="site-container footer-bottom"><span>© {new Date().getFullYear()} Red Regional de Medios de Comunicación.</span><span>Sur del Cesar · Magdalena Medio · Colombia</span><Link href="/admin">Acceso administrativo</Link></div></footer>}
