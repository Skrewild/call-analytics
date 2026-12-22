# Call Analytics

Assignment 2. Performance profiling and optimization of a data-intensive frontend application.

The application shows 5,000 call recordings with spectral features and synthetic speech scores. The data is generated, it does not come from a real model.

**Stack:** React 19, TypeScript, Vite, react-window, Recharts, ExcelJS

- `initial` is the version with performance problems
- `optimized` is the same application after optimization
- `measure` has the scripts for the measurements and their results
- `docs` has the report and screenshots

Report: [docs/Report.pdf](docs/Report.pdf)

## Running

Requirements: Node.js 22+

```bash
npm install
npm run dev:initial     # http://localhost:5181
npm run dev:optimized   # http://localhost:5182
```

## Production build and tests

```bash
npm run build
npm test
```

## Measurements

```bash
npm run measure
```

The script needs Google Chrome. If it is not in the default Windows folder, set the path in `CHROME_PATH`. The measurements take about 10 minutes, and the results are written to `measure/results`.

`measure/variants` has two tables for the intermediate builds: `virtual` is the initial version with only virtualization added, and `memo` is the optimized version without virtualization.
