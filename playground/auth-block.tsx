import { useEffect, useState } from "react";
import { BlockPreviewFrame } from "./block-preview-frame";
import { BlockSource } from "./block-source";
import type { AuthLayoutVariant, AuthProvider } from "../docs/recipes/auth-layout";
import { SignIn } from "../docs/recipes/sign-in";
import { SignUp } from "../docs/recipes/sign-up";
import authLayoutSource from "../docs/recipes/auth-layout.tsx?raw";
import signInSource from "../docs/recipes/sign-in.tsx?raw";
import signUpSource from "../docs/recipes/sign-up.tsx?raw";

const layouts = [
  { id: "centered", label: "Centered card", description: "A compact form in a layered card." },
  { id: "split", label: "Split panel", description: "A form paired with a workspace introduction." },
  { id: "split-card", label: "Split centered card", description: "A centered card with a form and a companion panel." },
] satisfies { id: AuthLayoutVariant; label: string; description: string }[];

const flows = [
  { id: "sign-in", label: "Sign in", source: signInSource },
  { id: "sign-up", label: "Sign up", source: signUpSource },
];

export const authSourceFiles = [
  ...flows.map(({ id, source }) => ({ name: `${id}.tsx`, source })),
  { name: "auth-layout.tsx", source: authLayoutSource },
];

export const authLayouts = layouts.map((layout) => ({ ...layout, href: `#/blocks/auth/${layout.id}` }));

export const authPages = flows.flatMap((flow) => layouts.map((layout) => ({
    ...layout,
    flow: flow.id,
    title: flow.label,
    source: flow.source,
    href: `#/blocks/auth/${flow.id}/${layout.id}`,
    alias: layout.id === "centered" ? `#/blocks/auth/${flow.id}`
      : layout.id === "split-card" ? `#/blocks/auth/${flow.id}/header` : undefined,
})));

type AuthPage = (typeof authPages)[number];

export function AuthBlock({ layout, initialFlow }: { layout: AuthLayoutVariant; initialFlow: string }) {
  const [flow, setFlow] = useState(initialFlow);
  const current = flows.find(({ id }) => id === flow) ?? flows[0];

  function syncFlow(url: URL) {
    const preview = url.searchParams.get("preview");
    const selectedFlow = flows.find(({ id }) => url.hash === `#${id}`)
      ?? flows.find(({ id }) => preview === `auth/${id}/${layout}`);
    if (selectedFlow) setFlow(selectedFlow.id);
  }

  return (
    <div className="grid min-w-0 gap-6">
      <BlockPreviewFrame preview={`auth/${initialFlow}/${layout}`} title={current.label} onPreviewLocationChange={syncFlow} />
      <BlockSource files={[
        { name: `${current.id}.tsx`, source: current.source },
        { name: "auth-layout.tsx", source: authLayoutSource },
      ]}>
        <p className="text-sm text-sato-ink-subtle">Save both files in the same directory and set <code>layout="{layout}"</code> on the form. Pass <code>onSocialSignIn</code> to show provider actions.</p>
      </BlockSource>
    </div>
  );
}

export function AuthShowcase({ page }: { page: AuthPage }) {
  const [status, setStatus] = useState("");
  const [flow, setFlow] = useState(() => flows.find(({ id }) => window.location.hash === `#${id}`)?.id ?? page.flow);

  useEffect(() => {
    function updateFlow() {
      const selected = flows.find(({ id }) => window.location.hash === `#${id}`);
      setFlow(selected?.id ?? page.flow);
      setStatus("");
    }

    window.addEventListener("hashchange", updateFlow);
    return () => window.removeEventListener("hashchange", updateFlow);
  }, [page.flow]);

  function showProvider(provider: AuthProvider) {
    const name = provider === "google" ? "Google" : "GitHub";
    setStatus(`${name} selected. Connect this action to your app’s authentication flow.`);
  }

  function showSubmission() {
    setStatus("Preview submitted. Connect the form to your app to handle authentication.");
  }
  const signUp = flow === "sign-up";
  const brand = (
    <div className="flex items-center gap-2 text-sm font-semibold text-sato-ink-strong">
      <img src={new URL("../public/sato.svg", import.meta.url).href} alt="" width={24} height={24} />
      <span>Sato UI</span>
    </div>
  );
  const companion = signUp
    ? { title: "Start a workspace", description: "Keep your projects, updates, and teammates together." }
    : { title: "Pick up where you left off", description: "Return to your workspace and catch up on your team’s activity." };

  return (
    <main className="[&>div]:min-h-dvh">
      {signUp
        ? <SignUp signInHref="#sign-in" layout={page.id} brand={brand} companion={companion} onSignUp={showSubmission} onSocialSignIn={showProvider} />
        : <SignIn signUpHref="#sign-up" layout={page.id} brand={brand} companion={companion} onSignIn={showSubmission} onSocialSignIn={showProvider} />}
      <p role="status" className={status ? "fixed inset-x-4 bottom-4 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-sato-card border border-sato-line bg-sato-base p-3 text-sm text-sato-ink-subtle" : "sr-only"}>
        {status}
      </p>
    </main>
  );
}
