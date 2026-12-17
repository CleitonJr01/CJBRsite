import type { Metadata } from "next";
import "@/components/modelos/modelos.css";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  icons: { icon: "/favicon.svg" },
};

export default function ModelosLayout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
