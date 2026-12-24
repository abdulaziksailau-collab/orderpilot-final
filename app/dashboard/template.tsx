import ThemeApplier from "@/components/theme/ThemeApplier";

export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeApplier />
      {children}
    </>
  );
}