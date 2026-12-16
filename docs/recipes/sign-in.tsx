import type { FormEvent, ReactNode } from "react";
import { Button, Field, Input, Link, PasswordInput } from "sato-ui";
import { AuthLayout, type AuthLayoutVariant, type AuthProvider } from "./auth-layout";

interface SignInProps {
  layout?: AuthLayoutVariant;
  onSocialSignIn?: (provider: AuthProvider) => void;
  brand?: ReactNode;
  companion?: { title: string; description: string };
  signUpHref: string;
  onSignIn: (credentials: { email: string; password: string }) => void;
}

export function SignIn({ layout, brand, companion, onSocialSignIn, signUpHref, onSignIn }: SignInProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSignIn({ email: String(data.get("email")).trim(), password: String(data.get("password")) });
  }

  return (
    <AuthLayout
      variant={layout}
      onSocialSignIn={onSocialSignIn}
      brand={brand}
      companion={companion}
      title="Sign in"
      description="Enter your email and password to continue."
      footer={<p>New here? <Link href={signUpHref}>Create an account</Link></p>}
    >
      <form method="post" className="grid gap-4" onSubmit={handleSubmit}>
        <Field label="Email">
          <Input name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <PasswordInput name="password" autoComplete="current-password" required />
        </Field>
        <Button type="submit" className="w-full">Sign in</Button>
      </form>
    </AuthLayout>
  );
}
