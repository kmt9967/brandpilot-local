import type { Metadata } from "next";
import {Footer,Header} from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = { title: "BrandPilot Local", description: "Private multimodal campaign studio foundation" };

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>;
}
