import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AITasty - Food Ordering Platform",
  description: "A clean and modern food ordering platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
