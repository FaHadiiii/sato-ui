import { useId } from "react";
import { Button, Empty, Table } from "sato-ui";

export interface Project {
  id: string;
  name: string;
  status: "Active" | "Archived";
}

type ProjectListProps = {
  projects: readonly Project[];
  loading: boolean;
  onEdit: (projectId: string) => void;
};

export function ProjectList({ projects, loading, onEdit }: ProjectListProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="grid gap-3">
      <h2 id={headingId} className="text-lg font-semibold text-sato-ink-strong">Projects</h2>
      <p role="status" className={loading ? "text-sm text-sato-ink-subtle" : "sr-only"}>
        {loading ? "Loading projects…" : ""}
      </p>
      <div aria-busy={loading}>
        {!loading && (projects.length === 0 ? (
          <Empty heading="No projects yet" description="Projects will appear here after they’re created." />
        ) : (
          <Table>
            <caption className="sr-only">Project names, statuses, and actions</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <th scope="row">{project.name}</th>
                  <td>{project.status}</td>
                  <td>
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Edit ${project.name}`}
                      onClick={() => onEdit(project.id)}
                    >
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ))}
      </div>
    </section>
  );
}
