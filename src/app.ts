import express from 'express';

export const app = express();

app.use(express.json());

// (Do not modify) Health check endpoint
app.get('/health', function (_, res) {
  res.sendStatus(200);
});

/**
 * Parses a query parameter into a finite number, returning null if missing or invalid.
 */
function parseNumber(value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Extracts and validates the `a` and `b` numeric query operands.
 */
function parseOperands(aRaw: unknown, bRaw: unknown): [number, number] | null {
  const a = parseNumber(aRaw);
  const b = parseNumber(bRaw);
  if (a === null || b === null) {
    return null;
  }
  return [a, b];
}

/**
 * Shared handler for binary arithmetic endpoints.
 */
function handleArithmetic(
  req: express.Request,
  res: express.Response,
  operation: (a: number, b: number) => number
): void {
  const operands = parseOperands(req.query.a, req.query.b);
  if (!operands) {
    res.status(400).json({ error: 'Invalid operands' });
    return;
  }
  const [a, b] = operands;
  res.json({ result: operation(a, b) });
}

app.get('/api/v1/add', function (req, res) {
  handleArithmetic(req, res, (a, b) => a + b);
});

app.get('/api/v1/subtract', function (req, res) {
  handleArithmetic(req, res, (a, b) => a - b);
});

app.get('/api/v1/multiply', function (req, res) {
  handleArithmetic(req, res, (a, b) => a * b);
});

app.get('/api/v1/divide', function (req, res) {
  const operands = parseOperands(req.query.a, req.query.b);
  if (!operands) {
    res.status(400).json({ error: 'Invalid operands' });
    return;
  }
  const [a, b] = operands;
  if (b === 0) {
    res.status(400).json({ error: 'Division by zero' });
    return;
  }
  res.json({ result: a / b });
});
