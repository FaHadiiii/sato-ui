import type { FormEvent, ReactNode } from "react";
import { Button, Field, Input, Link, PasswordInput } from "sato-ui";
import { AuthLayout, type AuthLayoutVariant, type AuthProvider } from "./auth-layout";

interface SignUpProps {
  layout?: AuthLayoutVariant;
  onSocialSignIn?: (provider: AuthProvider) => void;
  brand?: ReactNode;
  companion?: { title: string; description: string };
  signInHref: string;
  onSignUp: (details: { name: string; email: string; password: string }) => void;
}

export function SignUp({ layout, brand, companion, onSocialSignIn, signInHref, onSignUp }: SignUpProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    if (!name) {
      event.currentTarget.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
      return;
    }
    onSignUp({ name, email: String(data.get("email")).trim(), password: String(data.get("password")) });
  }

  return (
    <AuthLayout
      variant={layout}
      onSocialSignIn={onSocialSignIn}
      brand={brand}
      companion={companion}
      title="Create an account"
      description="Enter your details to get started."
      footer={<p>Already have an account? <Link href={signInHref}>Sign in</Link></p>}
    >
      <form method="post" className="grid gap-4" onSubmit={handleSubmit}>
        <Field label="Name">
          <Input name="name" autoComplete="name" required pattern=".*\S.*" />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <PasswordInput name="password" autoComplete="new-password" required />
        </Field>
        <Button type="submit" className="w-full">Sign up</Button>
      </form>
    </AuthLayout>
  );
}
