import { useRef, useState, type FormEvent } from "react";
import { Button, Dialog, DialogClose, Field, Input } from "sato-ui";

export function ProjectDialog({ onCreate }: { onCreate: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const error = submitted && !name.trim() ? "Enter a project name." : undefined;

  function changeOpen(nextOpen: boolean) {
    if (nextOpen) {
      setName("");
      setSubmitted(false);
    }
    setOpen(nextOpen);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const projectName = name.trim();

    if (!projectName) {
      setSubmitted(true);
      nameRef.current?.focus();
      return;
    }

    onCreate(projectName);
    changeOpen(false);
  }

  return (
    <Dialog
      title="Create project"
      description="Name the project before sharing it with your team."
      trigger={<Button ref={triggerRef}>New project</Button>}
      open={open}
      onOpenChange={changeOpen}
      initialFocus={nameRef}
      finalFocus={triggerRef}
    >
      <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
        <Field label="Project name" error={error}>
          <Input
            ref={nameRef}
            name="project"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          <DialogClose render={<Button type="button" variant="secondary" />}>Cancel</DialogClose>
          <Button type="submit">Create project</Button>
        </div>
      </form>
    </Dialog>
  );
}
