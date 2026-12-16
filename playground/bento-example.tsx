import { Bento, BentoItem, Card } from "sato-ui";

export function BentoExample() {
  return (
    <Bento className="w-full" aria-hidden="true">
      <BentoItem colSpan={2} rowSpan={2}>
        <Card variant="outline" className="h-full" />
      </BentoItem>
      <BentoItem>
        <Card variant="outline" className="h-full" />
      </BentoItem>
      <BentoItem>
        <Card variant="outline" className="h-full" />
      </BentoItem>
      <BentoItem colSpan={2}>
        <Card variant="outline" className="h-full" />
      </BentoItem>
    </Bento>
  );
}
