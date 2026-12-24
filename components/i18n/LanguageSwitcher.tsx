import LanguageSwitcher from "../components/i18n/LanguageSwitcher";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div hidden>
        <LanguageSwitcher />
      </div>
    </>
  );
}
