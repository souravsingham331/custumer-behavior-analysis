import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { FilterProvider } from "@/context/FilterContext";

export const metadata: Metadata = {
  title: "BehaviorIQ - Customer Behavior Analytics & Intelligence Platform",
  description: "Enterprise SaaS customer segmentation, churn prediction, CLV, and behavioral analytics platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-blue-500/20">
        <ThemeProvider>
          <AuthProvider>
            <FilterProvider>
              {children}
            </FilterProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
