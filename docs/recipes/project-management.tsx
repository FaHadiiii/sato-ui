import { useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Button, Dialog, DialogClose, Empty, Field, Input, Table } from "sato-ui";

type Project = { id: number; name: string };
type Draft = { projectId: number | null; name: string };

export function ProjectManagement() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({ projectId: null, name: "" });
  const [submitted, setSubmitted] = useState(false);
  const nextId = useRef(1);
  const openerRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const creating = draft.projectId === null;
  const error = submitted && !draft.name.trim() ? "Enter a project name." : undefined;

  function openEditor(event: MouseEvent<HTMLButtonElement>, project?: Project) {
    openerRef.current = event.currentTarget;
    setDraft({ projectId: project?.id ?? null, name: project?.name ?? "" });
    setSubmitted(false);
    setOpen(true);
  }

  function saveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) {
      setSubmitted(true);
      nameRef.current?.focus();
      return;
    }

    if (draft.projectId === null) {
      const id = nextId.current++;
      setProjects((current) => [...current, { id, name }]);
    } else {
      setProjects((current) =>
        current.map((project) => project.id === draft.projectId ? { ...project, name } : project),
      );
    }
    setOpen(false);
  }

  return (
    <section aria-label="Projects" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-sato-ink-strong">Projects</h2>
        <Button aria-haspopup="dialog" onClick={(event) => openEditor(event)}>New project</Button>
      </div>

      {projects.length === 0 ? (
        <Empty heading="No projects yet" description="Use New project to create your first project." />
      ) : (
        <Table>
          <caption className="sr-only">Project names and actions</caption>
          <thead>
            <tr><th scope="col">Name</th><th scope="col">Actions</th></tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <th scope="row">{project.name}</th>
                <td>
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Edit ${project.name}`}
                    aria-haspopup="dialog"
                    onClick={(event) => openEditor(event, project)}
                  >
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Dialog
        title={creating ? "Create project" : "Edit project"}
        open={open}
        onOpenChange={setOpen}
        initialFocus={nameRef}
        finalFocus={openerRef}
      >
        <form className="grid gap-4" noValidate onSubmit={saveProject}>
          <Field label="Project name" error={error}>
            <Input
              ref={nameRef}
              name="project"
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              required
            />
          </Field>
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose render={<Button type="button" variant="secondary" />}>Cancel</DialogClose>
            <Button type="submit">{creating ? "Create project" : "Save changes"}</Button>
          </div>
        </form>
      </Dialog>
    </section>
  );
}
