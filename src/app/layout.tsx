import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata={title:"Just Lend It | Borrow Nearby. Share Freely.",description:"Find what you need. Lend what you have. Make sharing part of everyday life."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
