
import type React from "react";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/libs/supabase/auth-context";
import { SupabaseProvider } from "@/libs/supabase/SupabaseProvider";
import { Header } from "@/components/header";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Google Community Review Helper",
  description:
    "Streamline the process of removing illegitimate Google reviews",
};

export async function generateStaticParams() {
  return [{ region: "de" }, { region: "au" }];
}

export const dynamicParams = false;

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;

  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} bg-gray-950 text-gray-200`}
        suppressHydrationWarning
      >
        <div className="min-h-screen">
          <Suspense
            fallback={
              <div className="text-center py-10">
                Loading...
              </div>
            }
          >
            <SupabaseProvider region={region}>
              <AuthProvider>
                <Header />
                <main className="py-8">
                  <div className="container mx-auto px-4">
                    {children}
                  </div>
                </main>
              </AuthProvider>
            </SupabaseProvider>
          </Suspense>
        </div>

        <Toaster />
      </body>
    </html>
  );
}
