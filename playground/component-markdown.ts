export function componentMarkdown({
  name, description, example, props, documentation, examples = [], heading = "#", snippetTypeChecked,
}: {
  name: string;
  description: string;
  example: string;
  props: Iterable<readonly [string, string]>;
  documentation: string;
  examples?: readonly { title: string; description: string; code: string }[];
  heading?: "#" | "##";
  snippetTypeChecked?: boolean;
}) {
  const parameters = [...props].map(([prop, usage]) => `- \`${prop}\`: ${usage}`);
  const code = (source: string) => `\`\`\`tsx\n${source.trimEnd()}\n\`\`\``;

  return [
    `${heading} ${name}`,
    description,
    ...(snippetTypeChecked ? ["Usage snippet: type-checked against the published declarations."] : []),
    code(example),
    ...examples.flatMap(({ title, description, code: source }) =>
      [`${heading}# ${title}`, description, code(source)]),
    ...(parameters.length ? [`${heading}# Parameters`, parameters.join("\n")] : []),
    `[Playground reference](${documentation})`,
  ].join("\n\n");
}
