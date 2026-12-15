import * as React from "react";
import { cn } from "../../lib/cn";

export type ChartType = "bar" | "column" | "line" | "area" | "donut";

export interface ChartDataPoint {
  label: string;
  value: number;
}

export interface ChartProps {
  type: ChartType;
  data: readonly ChartDataPoint[];
  title: string;
  description?: React.ReactNode;
  categoryLabel?: string;
  valueLabel?: string;
  formatValue?: (value: number) => string;
  emptyMessage?: string;
  className?: string;
}

const numberFormat = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 15 });
const axisFormat = new Intl.NumberFormat(undefined, { notation: "compact", maximumSignificantDigits: 3 });
const percentFormat = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });
const palette = Array.from({ length: 6 }, (_, index) => `var(--sato-chart-${index + 1})`);

function chartScale(data: readonly ChartDataPoint[]) {
  // Normalize first so subtracting large values on opposite sides of zero stays finite.
  const { min, max } = data.reduce(({ min, max }, { value }) => ({
    min: Math.min(min, value),
    max: Math.max(max, value),
  }), { min: 0, max: 0 });
  const magnitude = Math.max(-min, max) || 1;
  const lower = min / magnitude;
  const upper = min === max ? 1 : max / magnitude;
  const span = upper - lower;

  return {
    position: (value: number) => (value / magnitude - lower) / span,
    ticks: Array.from({ length: 5 }, (_, index) => ({
      position: index / 4,
      value: (lower * (1 - index / 4) + upper * (index / 4)) * magnitude,
    })),
  };
}

interface ChartPlotProps {
  data: readonly ChartDataPoint[];
  title: string;
  categoryLabel: string;
  valueLabel: string;
  formatValue: (value: number) => string;
}

function BarPlot({ data, title, categoryLabel, valueLabel, formatValue }: ChartPlotProps) {
  const scale = chartScale(data);
  const zero = scale.position(0);

  return (
    <table aria-label={title} className="w-full table-fixed border-separate border-spacing-0 text-start text-sm">
      <colgroup><col className="w-1/3 sm:w-1/4" /><col /><col className="w-[5.5rem] sm:w-28" /></colgroup>
      <thead className="bg-sato-layer-shell text-xs text-sato-ink-subtle">
        <tr>
          <th scope="col" className="rounded-s-sato-control px-2 py-2 text-start font-medium">{categoryLabel}</th>
          <td aria-hidden="true" />
          <th scope="col" className="rounded-e-sato-control px-2 py-2 text-end font-medium">{valueLabel}</th>
        </tr>
      </thead>
      <tbody>
        {data.map(({ label, value }, index) => {
          const end = scale.position(value);
          const startPercent = Math.min(zero, end) * 100;
          const endPercent = Math.max(zero, end) * 100;
          return (
            <tr key={index}>
              <th scope="row" className="break-words px-2 py-2 text-start font-medium">{label}</th>
              <td aria-hidden="true" className="relative">
                {scale.ticks.slice(1, -1).map(({ position }) => (
                  <span key={position} className="pointer-events-none absolute inset-y-0 border-l border-dashed border-sato-hairline" style={{ left: `${position * 100}%` }} />
                ))}
                <div className="relative h-2.5 overflow-hidden">
                  {value === 0 ? <span className="absolute inset-0 rounded-sato-sm bg-(--sato-chart-track)" /> : (
                    <>
                      {startPercent > 0 && <span
                        className="absolute inset-y-0 left-0 rounded-sato-sm bg-(--sato-chart-track)"
                        style={{ width: `max(0px, calc(${startPercent}% - var(--sato-chart-bar-gap)))` }}
                      />}
                      <span
                        className="absolute inset-y-0 rounded-sato-sm bg-linear-to-b from-(--sato-chart-highlight) to-(--sato-chart-1)"
                        style={{ left: `${startPercent}%`, width: `${endPercent - startPercent}%` }}
                      />
                      {endPercent < 100 && <span
                        className="absolute inset-y-0 right-0 rounded-sato-sm bg-(--sato-chart-track)"
                        style={{ left: `min(100%, calc(${endPercent}% + var(--sato-chart-bar-gap)))` }}
                      />}
                    </>
                  )}
                </div>
              </td>
              <td className="break-words px-2 py-2 text-end tabular-nums">{formatValue(value)}</td>
            </tr>
          );
        })}
      </tbody>
      <tfoot aria-hidden="true">
        <tr>
          <td />
          <td><div className="relative mt-1 h-4 text-[0.625rem] text-sato-ink-subtle tabular-nums sm:text-xs">
            {scale.ticks.map(({ value, position }) => (
              <span key={position} className={cn("absolute whitespace-nowrap",
                position === 0 ? "left-0" : position === 1 ? "right-0" : "hidden -translate-x-1/2 @min-[28rem]:block")}
                style={position > 0 && position < 1 ? { left: `${position * 100}%` } : undefined}
              >{axisFormat.format(value)}</span>
            ))}
          </div></td>
          <td />
        </tr>
      </tfoot>
    </table>
  );
}

const plotWidth = 1000;
const plotHeight = 200;

function CartesianPlot({ data, formatValue, type }: Pick<ChartPlotProps, "data" | "formatValue"> & { type: "column" | "line" | "area" }) {
  const gradientId = React.useId();
  const areaGradientId = React.useId();
  const scale = chartScale(data);
  const toY = (position: number) => (1 - position) * plotHeight;
  const baseline = toY(scale.position(0));
  const step = plotWidth / data.length;
  const points = data.map(({ value }, index) => ({ x: step * (index + 0.5), y: toY(scale.position(value)) }));
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const labelInterval = Math.max(1, Math.ceil(data.length / 5));

  return (
    <div aria-hidden="true" className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-2 pt-2">
      <div className="relative w-10 text-end text-[0.625rem] text-sato-ink-subtle tabular-nums sm:w-12 sm:text-xs">
        {scale.ticks.map(({ position, value }) => (
          <span key={position} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${(1 - position) * 100}%` }}>
            {axisFormat.format(value)}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${plotWidth} ${plotHeight}`} preserveAspectRatio="none" className="h-[200px] w-full overflow-visible">
        <defs>
          <linearGradient
            id={gradientId}
            gradientUnits={type === "column" ? "objectBoundingBox" : "userSpaceOnUse"}
            x1="0" y1="0" x2="0" y2={type === "column" ? "100%" : plotHeight}
          >
            <stop stopColor="var(--sato-chart-highlight)" />
            <stop offset="100%" stopColor="var(--sato-chart-1)" />
          </linearGradient>
          {type === "area" && (
            <linearGradient id={areaGradientId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={plotHeight}>
              <stop stopColor="var(--sato-chart-highlight)" stopOpacity={0.42} />
              <stop offset="100%" stopColor="var(--sato-chart-1)" stopOpacity={0.08} />
            </linearGradient>
          )}
        </defs>
        {scale.ticks.map(({ position }) => (
          <line key={position} x1="0" x2={plotWidth} y1={toY(position)} y2={toY(position)} vectorEffect="non-scaling-stroke" stroke="var(--sato-line)" strokeDasharray="3 4" />
        ))}
        <line x1="0" x2={plotWidth} y1={baseline} y2={baseline} vectorEffect="non-scaling-stroke" stroke="var(--sato-line)" />
        {type === "area" && <polygon points={`${first.x},${baseline} ${line} ${last.x},${baseline}`} fill={`url(#${areaGradientId})`} />}
        {type === "column" ? points.map(({ x, y }, index) => {
          const start = Math.min(y, baseline);
          const end = Math.max(y, baseline);
          const shape = { x: x - step * 0.3, width: step * 0.6, rx: Math.min(step * 0.08, 6), ry: 3 };
          return (
            <g key={index}>
              <title>{data[index].label}: {formatValue(data[index].value)}</title>
              {start === end ? <rect {...shape} y="0" height={plotHeight} fill="var(--sato-chart-track)" /> : (
                <>
                  <rect {...shape} y="0" style={{ height: `max(0px, calc(${start}px - var(--sato-chart-bar-gap)))` }} fill="var(--sato-chart-track)" />
                  <rect {...shape} y={start} height={end - start} fill={`url(#${gradientId})`} />
                  <rect {...shape}
                    style={{ y: `calc(${end}px + var(--sato-chart-bar-gap))`, height: `max(0px, calc(${plotHeight - end}px - var(--sato-chart-bar-gap)))` }}
                    fill="var(--sato-chart-track)" />
                </>
              )}
            </g>
          );
        }) : (
          <>
            <polyline points={line} fill="none" stroke={`url(#${gradientId})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {points.map(({ x, y }, index) => (
              <g key={index}>
                <title>{data[index].label}: {formatValue(data[index].value)}</title>
                <rect x={x - step / 2} y="0" width={step} height={plotHeight} fill="transparent" />
                <line x1={x} x2={x} y1={y} y2={y} stroke="var(--sato-chart-highlight)" strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" pointerEvents="none" />
              </g>
            ))}
          </>
        )}
      </svg>
      <div className="relative col-start-2 h-4 text-center text-[0.625rem] text-sato-ink-subtle sm:text-xs">
        {data.map(({ label }, index) => index % labelInterval === 0 && (
          <span key={index} className="absolute max-w-[20%] -translate-x-1/2 truncate px-0.5" style={{ left: `${(points[index].x / plotWidth) * 100}%` }} title={label}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

const donutCenter = 60;
const donutRadius = 48;
const donutThickness = 14;
const fullTurn = 2 * Math.PI;

function donutPoint(radius: number, angle: number) {
  return `${donutCenter + radius * Math.cos(angle)},${donutCenter + radius * Math.sin(angle)}`;
}

function donutSlicePath(startFraction: number, fraction: number) {
  const outer = donutRadius + donutThickness / 2;
  const inner = donutRadius - donutThickness / 2;
  // At the default ring size, the slice gap and corner radius are about 4 px.
  const gap = Math.min(0.011, fraction / 2);
  const start = (startFraction + gap / 2) * fullTurn - Math.PI / 2;
  const sweep = (fraction - gap) * fullTurn;
  const end = start + sweep;
  const corner = Math.min(3.33, inner * sweep / 4);
  const outerInset = corner / outer;
  const innerInset = corner / inner;
  const largeOuterArc = Number(sweep - 2 * outerInset > Math.PI);
  const largeInnerArc = Number(sweep - 2 * innerInset > Math.PI);

  return [
    `M ${donutPoint(outer - corner, start)}`,
    `Q ${donutPoint(outer, start)} ${donutPoint(outer, start + outerInset)}`,
    `A ${outer} ${outer} 0 ${largeOuterArc} 1 ${donutPoint(outer, end - outerInset)}`,
    `Q ${donutPoint(outer, end)} ${donutPoint(outer - corner, end)}`,
    `L ${donutPoint(inner + corner, end)}`,
    `Q ${donutPoint(inner, end)} ${donutPoint(inner, end - innerInset)}`,
    `A ${inner} ${inner} 0 ${largeInnerArc} 0 ${donutPoint(inner, start + innerInset)}`,
    `Q ${donutPoint(inner, start)} ${donutPoint(inner + corner, start)} Z`,
  ].join(" ");
}

function DonutPlot({ data, formatValue }: Pick<ChartPlotProps, "data" | "formatValue">) {
  const gradientId = React.useId();
  const max = data.reduce((result, { value }) => Math.max(result, value), 0);
  const total = data.reduce((sum, { value }) => sum + value / max, 0);
  const hasMultipleSlices = data.filter(({ value }) => value > 0).length > 1;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <div className="relative size-36 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="size-full" fill="none">
          <defs>
            {palette.map((color, index) => (
              <linearGradient key={color} id={gradientId + "-" + index} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={donutCenter * 2}>
                <stop stopColor={`color-mix(in oklch, ${color}, white var(--sato-chart-highlight-mix))`} />
                <stop offset="100%" stopColor={color} />
              </linearGradient>
            ))}
          </defs>
          {data.map(({ value }, index) => {
            const fraction = (value / max) / total;
            const start = offset;
            offset += fraction;
            if (fraction === 0) return null;
            const gradient = `url(#${gradientId}-${index % palette.length})`;
            return hasMultipleSlices
              ? <path key={index} d={donutSlicePath(start, fraction)} fill={gradient} />
              : <circle key={index} cx={donutCenter} cy={donutCenter} r={donutRadius} stroke={gradient} strokeWidth={donutThickness} />;
          })}
        </svg>
        {Number.isFinite(total * max) && (
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-7 text-center">
            <span className="truncate font-semibold text-sato-ink-strong tabular-nums">{axisFormat.format(total * max)}</span>
            <span className="text-xs text-sato-ink-subtle">Total</span>
          </div>
        )}
      </div>
      <ul className="grid min-w-0 flex-1 basis-40 gap-2 text-sm">
        {data.map(({ label, value }, index) => (
          <li key={index} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2">
            <span aria-hidden="true" className="mt-1.5 size-2 rounded-sato-sm" style={{ backgroundColor: palette[index % palette.length] }} />
            <span className="break-words">{label}</span>
            <span className="text-end tabular-nums">{formatValue(value)} <span className="text-sato-ink-subtle">({percentFormat.format(value / max / total)})</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DataValues({ data, title, categoryLabel, valueLabel, formatValue }: ChartPlotProps) {
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sato-sm text-sato-ink-subtle hover:text-sato-ink-strong focus-visible:outline-2 focus-visible:outline-sato-focus">View chart data</summary>
      <table aria-label={title + " data"} className="mt-2 w-full text-start text-sm">
        <thead className="text-sato-ink-subtle"><tr><th scope="col" className="py-1 text-start font-medium">{categoryLabel}</th><th scope="col" className="py-1 text-end font-medium">{valueLabel}</th></tr></thead>
        <tbody className="divide-y divide-sato-hairline">
          {data.map(({ label, value }, index) => <tr key={index}><th scope="row" className="py-1 text-start font-normal">{label}</th><td className="py-1 text-end tabular-nums">{formatValue(value)}</td></tr>)}
        </tbody>
      </table>
    </details>
  );
}

export const Chart = React.forwardRef<HTMLElement, ChartProps>(function Chart(
  { type, data, title, description, categoryLabel = "Category", valueLabel = "Value", formatValue = numberFormat.format,
    emptyMessage = "No data to display.", className }, ref,
) {
  const titleId = React.useId();
  const descriptionId = React.useId();
  const points = data.filter(({ value }) => Number.isFinite(value) && (type !== "donut" || value >= 0));
  const plotProps = { data: points, title, categoryLabel, valueLabel, formatValue };
  const empty = points.length === 0 || (type === "donut" && points.every(({ value }) => value === 0));

  return (
    <figure ref={ref} aria-labelledby={titleId} aria-describedby={description != null ? descriptionId : undefined}
      className={cn("@container grid w-full min-w-0 gap-4 text-sato-ink", className)}>
      <figcaption>
        <span id={titleId} className="block font-medium text-sato-ink-strong">{title}</span>
        {description != null && <span id={descriptionId} className="mt-1 block text-sm text-sato-ink-subtle">{description}</span>}
      </figcaption>
      {empty ? <p className="py-8 text-center text-sm text-sato-ink-subtle">{emptyMessage}</p>
        : type === "bar" ? <BarPlot {...plotProps} />
        : type === "donut" ? <DonutPlot {...plotProps} />
        : <><CartesianPlot {...plotProps} type={type} /><DataValues {...plotProps} /></>}
    </figure>
  );
});
