import UTDIBlueLogo from "@/components/icon/utdi-blue";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("common");
  return (
    <div className="flex flex-col h-screen w-full items-center justify-center">
      <UTDIBlueLogo/>
      <p className="-mt-8">{t("loading")}</p>
    </div>
  );
}
