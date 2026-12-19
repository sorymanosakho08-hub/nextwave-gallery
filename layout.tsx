import "./globals.css";import {Anton,Inter,Space_Mono} from "next/font/google";
const anton=Anton({weight:"400",subsets:["latin"],variable:"--font-anton"});const inter=Inter({subsets:["latin"],variable:"--font-inter"});const mono=Space_Mono({weight:"400",subsets:["latin"],variable:"--font-mono"});
export const metadata={title:"NEXTWAVE GALLERY",description:"EVERY MOMENT HAS A STORY."};
export const viewport={viewportFit:"cover" as const,themeColor:"#090909"};
export default function Root({children}:{children:React.ReactNode}){return <html lang="fr" className={`${anton.variable} ${inter.variable} ${mono.variable}`}><body>{children}</body></html>}
