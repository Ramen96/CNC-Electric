// Shared helpers for the Pages Functions in functions/api.
// Lives outside functions/ so Cloudflare doesn't turn it into a route.

export interface Env {
  SENDGRID_API_KEY: string;
  SENDGRID_SENDER_EMAIL: string;
  HR_EMAIL: string;
  CONTACT_EMAIL: string;
}

export interface Attachment {
  content: string; // Base64 encoded
  filename: string;
  type: string;
  disposition: "attachment";
}

interface SendOptions {
  to: string;
  from: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: Attachment[];
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);
}

// Escapes every string in a JSON value so form input can't inject HTML into the emails.
export function escapeDeep<T>(value: T): T {
  if (typeof value === "string") return escapeHtml(value) as T;
  if (Array.isArray(value)) return value.map(escapeDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, escapeDeep(v)]),
    ) as T;
  }
  return value;
}

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function missingEnv(env: Env, keys: (keyof Env)[]): string[] {
  return keys.filter((k) => !env[k]);
}

// SendGrid's v3 REST API; the @sendgrid/mail package needs Node APIs Workers don't have.
export async function sendEmail(apiKey: string, opts: SendOptions): Promise<void> {
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: opts.to }] }],
      from: { email: opts.from },
      ...(opts.replyTo && { reply_to: { email: opts.replyTo } }),
      subject: opts.subject,
      content: [{ type: "text/html", value: opts.html }],
      ...(opts.attachments?.length && { attachments: opts.attachments }),
    }),
  });

  if (!res.ok) {
    throw new Error(`SendGrid ${res.status}: ${await res.text()}`);
  }
}
