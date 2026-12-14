import type {Metadata} from "next";
import "./globals.css";

const siteUrl="https://massive-resources.vercel.app";

export const metadata:Metadata={
  metadataBase:new URL(siteUrl),
  title:{
    default:"MASSIVE RESOURCES | Your Gateway to the Best of the Internet",
    template:"%s | MASSIVE RESOURCES"
  },
  description:"Discover useful websites, free online resources, AI tools and digital opportunities in one place.",
  alternates:{canonical:"/"},
  openGraph:{
    type:"website",
    siteName:"MASSIVE RESOURCES",
    title:"MASSIVE RESOURCES | Your Gateway to the Best of the Internet",
    description:"Discover useful websites, free online resources, AI tools and digital opportunities in one place.",
    url:siteUrl
  },
  twitter:{
    card:"summary",
    title:"MASSIVE RESOURCES | Your Gateway to the Best of the Internet",
    description:"Discover useful websites, free online resources, AI tools and digital opportunities in one place."
  }
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
