import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"CreativeOS · Personal Studio",description:"Personal creative management workspace."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>}
