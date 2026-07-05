import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/providers";
import Sidebar from "@/components/layout/Sidebar";
import PageTransition from "@/components/providers/PageTransition";

export const metadata: Metadata = {
  title: "What Happens Next?",
  description: "AI-powered story prediction engine",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#012624" }}>
        <Providers>
          <Sidebar />
          <PageTransition>
            <div style={{ minHeight: "100vh" }}>
              {children}
            </div>
          </PageTransition>
        </Providers>
      </body>
    </html>
  );
}