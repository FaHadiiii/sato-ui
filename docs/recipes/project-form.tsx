import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "sato-ui";

export function ProjectForm({ onSave }: { onSave: (name: string) => void }) {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const error = submitted && !name.trim() ? "Enter a project name." : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const projectName = name.trim();
    if (projectName) onSave(projectName);
    else event.currentTarget.querySelector("input")?.focus();
  }

  return (
    <form className="grid max-w-sm gap-3" noValidate onSubmit={handleSubmit}>
      <Field label="Project name" description="Shown to your team." error={error}>
        <Input name="project" value={name} onChange={(event) => setName(event.target.value)} required />
      </Field>
      <Button type="submit">Create project</Button>
    </form>
  );
}
