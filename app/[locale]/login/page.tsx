import { AlertCircleIcon, ArrowLeftIcon, MailIcon } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { SignInWithGoogleButton } from "./components/sign-in-button";
import Image from "next/image";

export default function LoginPage() {
  const tlogin = useTranslations("login");

  const error = false;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-linear-120 from-gradient-hero-start to-gradient-hero-stop relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />

        <div className="relative z-10 flex flex-col justify-center p-12 text-primary-foreground">
          <div className="flex items-center gap-4 mb-8">
            <div className="size-26 rounded-xl flex items-center justify-center">
              <Image
                src="/logo/utdi-white.png"
                width={80}
                height={80}
                alt="UTDI Logo"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold">UTDI</h1>
              <p className="text-primary-foreground/70">International Office</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold mb-4 leading-tight">
            {tlogin("title.white")}
            <br />
            <span className="text-secondary">{tlogin("title.secondary")}</span>
          </h2>

          <p className="text-lg text-primary-foreground/80 mb-8 max-w-md">
            {tlogin("description")}
          </p>

          <div className="space-y-4 text-primary-foreground/70">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary-foreground/10 flex items-center justify-center">
                <span className="text-secondary font-bold">1</span>
              </div>
              <span>{tlogin("functions.0")}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary-foreground/10 flex items-center justify-center">
                <span className="text-secondary font-bold">2</span>
              </div>
              <span>{tlogin("functions.1")}</span>
            </div>
          </div>
        </div>

        {/* Decorative circles */}
        <div className="absolute -bottom-32 -right-32 h-64 w-64 rounded-full bg-secondary/10" />
        <div className="absolute -top-16 -right-16 h-32 w-32 rounded-full bg-secondary/5" />
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col">
        <div className="p-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md space-y-8">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="inline-flex flex-col items-center gap-3">
                <div className="size-20 rounded-xl flex items-center justify-center">
                  <Image
                    src="/logo/utdi-ori.png"
                    width={80}
                    height={80}
                    alt="UTDI Logo"
                  />
                </div>
                <div className="text-center">
                  <h1 className="text-xl font-bold text-foreground">UTDI</h1>
                  <p className="text-xs text-muted-foreground">
                    International Office
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center lg:text-left">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {tlogin("welcome")}
              </h2>
              <p className="text-muted-foreground">
                {tlogin("sign_in_caption")}
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                <AlertCircleIcon className="h-5 w-5 shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <SignInWithGoogleButton />

            <div className="bg-muted rounded-lg p-4">
              <div className="flex items-start gap-3">
                <MailIcon className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-foreground mb-1">
                    {tlogin("alert.title")}
                  </p>
                  <p className="text-muted-foreground">
                    {tlogin("alert.description.0")}{" "}
                    <span className="font-mono text-primary">
                      @students.utdi.ac.id
                    </span>{" "}
                    {tlogin("alert.description.1")}{" "}
                    <span className="font-mono text-primary">@utdi.ac.id</span>{" "}
                    {tlogin("alert.description.2")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} UTDI International Office
        </div>
      </div>
    </div>
  );
}
