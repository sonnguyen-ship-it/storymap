/** Normalize VN phone to +84… digits for lookup keys. */
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("84")) return `+${digits}`;
  if (digits.startsWith("0")) return `+84${digits.slice(1)}`;
  if (digits.length > 0) return `+84${digits}`;
  return "";
}

export function isValidPhone(normalized: string): boolean {
  return /^\+84\d{9,10}$/.test(normalized);
}
