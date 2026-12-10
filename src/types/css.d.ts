import "react";

// The paper's stylesheet is driven by custom properties set inline (--w, --len, --i, ...).
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
