import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brew & Bean — QR Code Café Ordering System",
  description: "Modern QR code table ordering platform for cafés.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#FDFBF7] text-[#2C221E]">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
