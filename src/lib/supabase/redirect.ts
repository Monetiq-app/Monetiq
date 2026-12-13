/** Only app paths are valid post-auth destinations. */
export function localDestination(value: string | null): string | null {
  if (!value || !/^\/[a-zA-Z0-9_/-]*$/.test(value) || value.startsWith('//')) return null;
  return value;
}
