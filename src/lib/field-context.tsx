import * as React from "react";

export interface FieldContextValue {
  id: string;
  labelId?: string;
  describedBy?: string;
  invalid?: boolean;
}

export const FieldContext = React.createContext<FieldContextValue | null>(null);

interface FieldAwareProps extends React.AriaAttributes {
  id?: string;
}

export function useFieldProps<T extends FieldAwareProps>(props: T): T {
  const field = React.useContext(FieldContext);

  if (!field) return props;

  const describedBy = [props["aria-describedby"], field.describedBy].filter(Boolean).join(" ");

  return {
    ...props,
    id: props.id ?? field.id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid ? true : undefined),
  } as T;
}
