import { useState } from "react";
import { Autocomplete, Combobox, Field, Select } from "sato-ui";

const regions = [
  { value: "apac", label: "Asia Pacific" },
  { value: "eu", label: "Europe" },
];
const frameworks = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
];
const cities = [
  { value: "kl", label: "Kuala Lumpur" },
  { value: "sg", label: "Singapore" },
];

export function ProjectPickers() {
  const [framework, setFramework] = useState<string | null>(null);
  const [city, setCity] = useState("");

  return (
    <div className="grid max-w-sm gap-3">
      <Field label="Region">
        <Select name="region" options={regions} placeholder="Choose a region" />
      </Field>
      <Field label="Framework" description="Search and choose a supported framework.">
        <Combobox options={frameworks} value={framework} onValueChange={setFramework} />
      </Field>
      <Field label="City" description="Choose a suggestion or enter any city.">
        <Autocomplete options={cities} value={city} onValueChange={setCity} />
      </Field>
    </div>
  );
}
