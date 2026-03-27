export function normalizeSku(value: string) {
  return value.trim().toUpperCase().replace(/\.PDF$/i, "");
}
