export async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to textarea fallback
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function extractVariables(content: string): string[] {
  const seen = new Set<string>();
  const matches = content.matchAll(/\[([a-zA-Z0-9 _\-/]{1,32})\]/g);
  for (const match of matches) {
    const name = match[1].trim();
    if (name && !seen.has(name)) {
      seen.add(name);
    }
  }
  return Array.from(seen);
}

export function interpolateVariables(
  content: string,
  values: Record<string, string>
): string {
  return content.replace(/\[([a-zA-Z0-9 _\-/]{1,32})\]/g, (raw, name: string) => {
    const key = name.trim();
    const val = values[key]?.trim();
    return val ? val : raw;
  });
}

export function buildDropUrl(slug: string): string {
  if (typeof window === 'undefined') return `/d/${slug}`;
  return `${window.location.origin}/d/${slug}`;
}
