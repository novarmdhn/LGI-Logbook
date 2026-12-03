import { LintasCareShell } from "@/components/lintascare/lintascare-shell";

export default function LintasCareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LintasCareShell>{children}</LintasCareShell>;
}
