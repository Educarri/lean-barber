import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TopNav from "./TopNav";
import { auth } from "@/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Lean Barber - Reservas",
  description: "Reservá tu turno en Lean Barber de forma fácil y rápida",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="es">
      <body className={inter.className}>
        <div className="app-wrapper">
          <TopNav session={session} />
          {children}
        </div>
      </body>
    </html>
  );
}
