// Exact decimal comparison for grading. No eval, broad tolerances or runtime dependencies.
export function parseDecimal(input) {
  if (typeof input !== 'string' || input.length > 80) return null;
  const value = input.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null;
  const negative = value.startsWith('-'),
    unsigned = value.replace(/^[+-]/, '');
  const [whole = '0', fraction = ''] = unsigned.split('.');
  return {
    n: BigInt((whole || '0') + fraction) * (negative ? -1n : 1n),
    d: 10n ** BigInt(fraction.length),
  };
}
export function equalDecimal(a, b) {
  const x = parseDecimal(a),
    y = parseDecimal(b);
  return Boolean(x && y && x.n * y.d === y.n * x.d);
}
export const formatNumber = (value) => String(value).replace('.', ',');
export function calculate(expression, variables) {
  if (typeof expression === 'number') return expression;
  if (typeof expression === 'string') {
    if (!(expression in variables)) throw Error('Ukendt variabel: ' + expression);
    return Number(variables[expression].value);
  }
  const [op, ...parts] = expression,
    values = parts.map((p) => calculate(p, variables));
  if (op === '+') return values[0] + values[1];
  if (op === '-') return values[0] - values[1];
  if (op === '*') return values.reduce((a, b) => a * b, 1);
  if (op === '/') return values[0] / values[1];
  if (op === 'sqrt') return Math.sqrt(values[0]);
  throw Error('Ukendt matematisk operator');
}
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
function symbol(s) {
  const m = String(s).match(/^([A-Za-z]+)(\d+)$/);
  return m
    ? `<msub><mi>${m[1]}</mi><mn>${m[2]}</mn></msub>`
    : /^[A-Za-z]+$/.test(s)
      ? `<mi>${escape(s)}</mi>`
      : `<mtext>${escape(s)}</mtext>`;
}
export function plainMath(expr, variables = {}, numbers = false) {
  if (typeof expr === 'number') return formatNumber(expr);
  if (typeof expr === 'string')
    return numbers ? formatNumber(variables[expr]?.value ?? expr) : expr;
  const [op, ...p] = expr;
  if (op === 'sqrt') return '√(' + plainMath(p[0], variables, numbers) + ')';
  return (
    '(' +
    p
      .map((x) => plainMath(x, variables, numbers))
      .join({ '*': ' × ', '/': ' / ', '+': ' + ', '-': ' − ' }[op]) +
    ')'
  );
}
function expressionML(expr, variables, numbers) {
  if (typeof expr === 'number') return `<mn>${formatNumber(expr)}</mn>`;
  if (typeof expr === 'string')
    return numbers ? `<mn>${escape(formatNumber(variables[expr].value))}</mn>` : symbol(expr);
  const [op, ...parts] = expr,
    p = parts.map((x) => expressionML(x, variables, numbers));
  if (op === '/') return `<mfrac><mrow>${p[0]}</mrow><mrow>${p[1]}</mrow></mfrac>`;
  if (op === 'sqrt') return `<msqrt>${p[0]}</msqrt>`;
  return `<mrow><mo>(</mo>${p.join(`<mo>${{ '*': '×', '+': '+', '-': '−' }[op]}</mo>`)}<mo>)</mo></mrow>`;
}
export function mathHTML(lhs, expr, variables = {}, numbers = false, unit = '') {
  const description = lhs + ' = ' + plainMath(expr, variables, numbers) + (unit ? ' ' + unit : '');
  return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="block" aria-label="${escape(description)}"><mrow>${symbol(lhs)}<mo>=</mo>${expressionML(expr, variables, numbers)}${unit ? `<mtext> ${escape(unit)}</mtext>` : ''}</mrow></math>`;
}
