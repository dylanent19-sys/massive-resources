import type {Metadata} from "next";
import "./globals.css";
import VisitorTracker from "../components/VisitorTracker";
import {AuthProvider} from "../components/AuthProvider";

const siteUrl="https://massive-resources.vercel.app";

export const metadata:Metadata={
  metadataBase:new URL(siteUrl),
  title:{
    default:"MASSIVE RESOURCES | Your Gateway to the Best of the Internet",
    template:"%s | MASSIVE RESOURCES"
  },
  description:"Discover useful websites, free online resources, AI tools and digital opportunities in one place.",
  alternates:{canonical:"/"},
  verification:{
    google:"9K8f7cx9cigoO_hN-XfhYK2_KxNUKUK9y2AXKjIyvP0"
  },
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

const websiteStructuredData={
  "@context":"https://schema.org",
  "@type":"WebSite",
  name:"MASSIVE RESOURCES",
  alternateName:"Your Gateway to the Best of the Internet",
  url:siteUrl,
  description:"Discover useful websites, free online resources, AI tools and digital opportunities in one place.",
  publisher:{
    "@type":"Organization",
    name:"MASSIVE RESOURCES",
    url:siteUrl
  }
};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(websiteStructuredData).replace(/</g,"\\u003c")}}/>
    <AuthProvider>{children}</AuthProvider>
    <VisitorTracker/>
  </body></html>;
}
