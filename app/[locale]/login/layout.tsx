import { getSessionServer } from "@/lib/auth/server";
import { redirect } from "next/navigation";

export default async function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuth = await getSessionServer();

  if (isAuth) return redirect("/dashboard");

  return children;
}
