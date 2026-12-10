/** Print-only geometry and font overrides that primitives do not expose. */
export const PRINT_STYLES = `
  @page { size: A4 portrait; margin: 16mm; }
  :root {
    --custom-font-scale: 1;
    --custom-border-radius-multiplier: 1;
  }
  html, body {
    margin: 0;
    font-family: "DM Sans", ui-sans-serif, system-ui, sans-serif;
  }
  body {
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .lf-sheet { max-width: 178mm; margin: 0 auto; }
  .lf-key, .lf-key * { user-select: text; -webkit-user-select: text; }
  .lf-qr {
    flex: 0 0 30mm;
    width: 30mm;
  }
  .lf-qr svg { width: 100%; height: auto; display: block; }
  .lf-prose pre { background-color: #fff; }
`
