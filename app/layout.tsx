import type { Metadata } from "next";
import WorkspaceShell from "@/components/WorkspaceShell";
import { WorkspaceProvider } from "@/components/WorkspaceProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TenderTwin - Autonomous bid intelligence",
    template: "%s | TenderTwin",
  },
  description:
    "Analyze tender documents, assess bid fit, and build an evidence-backed compliance plan with Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WorkspaceProvider>
          <WorkspaceShell>{children}</WorkspaceShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
