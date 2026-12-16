import { useId, type ReactNode } from "react";
import { RiGithubFill, RiGoogleFill } from "@remixicon/react";
import { Background, Button, Card } from "sato-ui";

const socialProviders = [
  { id: "google", label: "Google", Icon: RiGoogleFill },
  { id: "github", label: "GitHub", Icon: RiGithubFill },
] as const;

export type AuthProvider = (typeof socialProviders)[number]["id"];

export type AuthLayoutVariant = "centered" | "split" | "split-card";

interface AuthLayoutProps {
  variant?: AuthLayoutVariant;
  title: string;
  description: string;
  brand?: ReactNode;
  companion?: { title: string; description: string };
  onSocialSignIn?: (provider: AuthProvider) => void;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthLayout({
  variant = "centered", title, description, brand, companion, onSocialSignIn, footer, children,
}: AuthLayoutProps) {
  const titleId = useId();
  const providersFollowEmail = variant !== "centered";
  const compactProviders = variant !== "centered";
  const separator = (
    <div className="flex items-center gap-3 text-xs text-sato-ink-subtle before:h-px before:flex-1 before:bg-sato-line after:h-px after:flex-1 after:bg-sato-line">
      {providersFollowEmail ? "or continue with" : "or continue with email"}
    </div>
  );
  const actions = onSocialSignIn && (
    <div className="grid gap-3">
      {providersFollowEmail && separator}
      <div className={compactProviders ? "grid grid-cols-2 gap-2" : "grid gap-2"}>
        {socialProviders.map(({ id, label, Icon }) => (
          <Button key={id} type="button" variant="secondary" aria-label={`Continue with ${label}`} onClick={() => onSocialSignIn(id)}>
            <Icon aria-hidden="true" className="size-4" />
            {compactProviders ? label : `Continue with ${label}`}
          </Button>
        ))}
      </div>
      {!providersFollowEmail && separator}
    </div>
  );

  if (variant === "centered") {
    return (
      <div className="grid min-h-96 content-center justify-items-center gap-4 bg-sato-recessed px-4 py-8 sm:py-12">
        {brand}
        <Card className="w-full max-w-sm" heading={title} description={description} footer={footer}>
          <div className="grid gap-4">{actions}{children}</div>
        </Card>
      </div>
    );
  }

  const form = (
    <section aria-labelledby={titleId} className="grid w-full max-w-sm gap-5">
      <div className="grid gap-1">
        <h2 id={titleId} className="text-xl font-semibold tracking-tight text-sato-ink-strong">{title}</h2>
        <p className="text-sm text-sato-ink-subtle">{description}</p>
      </div>
      {!providersFollowEmail && actions}
      {children}
      {providersFollowEmail && actions}
      <div className="text-sm text-sato-ink">{footer}</div>
    </section>
  );

  if (variant === "split-card") {
    return (
      <div className="grid min-h-96 place-items-center bg-sato-canvas px-4 py-8 sm:px-8 sm:py-12">
        <div className={companion
          ? "grid w-full max-w-4xl overflow-hidden rounded-sato-card border border-sato-line bg-sato-base shadow-sato-card md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
          : "grid w-full max-w-lg rounded-sato-card border border-sato-line bg-sato-base shadow-sato-card"}>
          <div className="grid content-center justify-items-center gap-5 p-5 sm:p-8 lg:p-10">
            <div className="w-full max-w-sm">{brand}</div>
            {form}
          </div>
          {companion && (
            <Background className="grid content-center gap-3 border-t border-sato-line bg-sato-tint p-6 md:border-s md:border-t-0 lg:p-10">
              <h2 className="max-w-xs text-2xl font-semibold tracking-tight text-sato-ink-strong">{companion.title}</h2>
              <p className="max-w-xs text-sm text-sato-ink-subtle">{companion.description}</p>
            </Background>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={companion ? "grid bg-sato-base md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : "grid bg-sato-base"}>
      <div className="grid min-h-96 content-center justify-items-center gap-6 px-4 py-8 sm:px-8 sm:py-12">
        <div className="w-full max-w-sm">{brand}</div>
        {form}
      </div>
      {companion && (
        <Background className="grid content-end gap-2 border-t border-sato-line bg-sato-recessed p-6 md:border-s md:border-t-0 lg:p-10">
          <h2 className="max-w-sm text-2xl font-semibold tracking-tight text-sato-ink-strong">{companion.title}</h2>
          <p className="max-w-sm text-sm text-sato-ink-subtle">{companion.description}</p>
        </Background>
      )}
    </div>
  );
}
