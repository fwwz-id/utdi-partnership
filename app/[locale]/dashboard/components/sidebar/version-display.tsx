import { APP_VERSION } from "@/lib/version";

export function VersionDisplay() {
  return (
    <div className="px-2 py-1 text-center">
      <p className="text-xs text-muted-foreground">
        v{APP_VERSION}
      </p>
    </div>
  );
}
