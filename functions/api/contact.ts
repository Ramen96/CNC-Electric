import { contactEmail } from "../../server/templates";
import { escapeDeep, json, missingEnv, readJson, sendEmail, type Env } from "../../server/email";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const missing = missingEnv(env, ["SENDGRID_API_KEY", "SENDGRID_SENDER_EMAIL", "CONTACT_EMAIL"]);
  if (missing.length) {
    console.error("Contact form: missing environment variables:", missing.join(", "));
    return json({ success: false, message: "Failed to send message" }, 500);
  }

  const body = await readJson(request);
  if (!body || typeof body.email !== "string" || !body.email || !body.name || !body.message) {
    return json({ success: false, message: "Name, email and message are required." }, 400);
  }

  const { subject, html } = contactEmail(escapeDeep(body));

  try {
    await sendEmail(env.SENDGRID_API_KEY, {
      to: env.CONTACT_EMAIL,
      from: env.SENDGRID_SENDER_EMAIL,
      replyTo: body.email,
      subject,
      html,
    });
    return json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("SendGrid Email Error (Contact Form):", error);
    return json({ success: false, message: "Failed to send message" }, 500);
  }
};
