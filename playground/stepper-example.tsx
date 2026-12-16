import { useState } from "react";
import { Stepper } from "sato-ui";

const steps = [
  { value: "details", label: "Details", description: "Name your workspace." },
  { value: "members", label: "Members", description: "Invite your team." },
  { value: "review", label: "Review", description: "Check your setup." },
];

export function StepperExample() {
  const [index, setIndex] = useState(1);

  return (
    <Stepper className="w-full max-w-xl" aria-label="Workspace setup" steps={steps} value={steps[index].value}
      onValueChange={(value) => setIndex(steps.findIndex((step) => step.value === value))} />
  );
}
