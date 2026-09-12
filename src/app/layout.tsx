import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://thehouseofoldmates.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "The House of Oldmates — Premier Café & Bistro in Model Town, Sonipat",
    template: "%s | The House of Oldmates",
  },
  description:
    "Welcome to The House of Oldmates in Model Town, Sonipat. Enjoy artisanal coffee, wood-fired pizzas, handcrafted pastas, desserts & instant table QR ordering.",
  keywords: [
    "The House of Oldmates",
    "The House of Oldmates Sonipat",
    "Café in Model Town Sonipat",
    "Best cafe in Sonipat",
    "Restaurants in Model Town Sonipat",
    "Gourmet Bistro Sonipat",
    "Sonipat cafe QR ordering",
    "Coffee shop Model Town Sonipat",
  ],
  authors: [{ name: "The House of Oldmates" }],
  creator: "The House of Oldmates",
  publisher: "The House of Oldmates",
  formatDetection: {
    telephone: true,
    address: true,
    email: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "The House of Oldmates — Café & Bistro in Model Town, Sonipat",
    description:
      "Indulge in artisanal coffees, wood-fired pizzas, gourmet pastas & instant table QR code ordering at The House of Oldmates, Model Town, Sonipat.",
    url: siteUrl,
    siteName: "The House of Oldmates",
    images: [
      {
        url: "/house-of-oldmates-logo.png",
        width: 800,
        height: 800,
        alt: "The House of Oldmates Café & Bistro Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The House of Oldmates — Model Town, Sonipat",
    description: "Premier Gourmet Café & Bistro in Model Town, Sonipat. Contactless table ordering & artisanal dining.",
    images: ["/house-of-oldmates-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "IN-HR",
    "geo.placename": "Model Town, Sonipat",
    "geo.position": "28.9967;77.0195",
    ICBM: "28.9967, 77.0195",
  },
};

const jsonLdSchema = {
  "@context": "https://schema.org",
  "@type": ["Restaurant", "CafeOrCoffeeShop"],
  "@id": `${siteUrl}/#restaurant`,
  name: "The House of Oldmates",
  alternateName: "The House of Oldmates Café & Bistro",
  description:
    "Premier Gourmet Café & Bistro in Model Town, Sonipat offering artisanal coffee, handcrafted pastas, wood-fired pizzas, signature mocktails, and instant table QR ordering.",
  image: `${siteUrl}/house-of-oldmates-logo.png`,
  logo: `${siteUrl}/house-of-oldmates-logo.png`,
  url: siteUrl,
  telephone: "+919817895700",
  priceRange: "₹₹",
  servesCuisine: ["Cafe", "Italian", "Continental", "Coffee", "Desserts", "Fast Food"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "131, Model Town",
    addressLocality: "Sonipat",
    addressRegion: "Haryana",
    postalCode: "131001",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 28.9967,
    longitude: 77.0195,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "11:00",
      closes: "23:00",
    },
  ],
  hasMenu: `${siteUrl}/menu`,
  acceptsReservations: "True",
  paymentAccepted: "Cash, Credit Card, UPI, Debit Card",
  currenciesAccepted: "INR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#FDFBF7] text-[#2C221E]">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
