import { ChartFrame, ChartFrameProps } from "./ChartFrame";

export interface AreaChartProps extends Omit<ChartFrameProps, "type"> {
  variant?: "glass" | "default";
}

export function AreaChart({ variant = "glass", ...props }: AreaChartProps) {
  return <ChartFrame type="area" variant={variant} {...props} />;
}
