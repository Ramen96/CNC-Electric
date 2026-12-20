import { jobApplicationEmail } from "../../server/templates";
import {
  escapeDeep,
  json,
  missingEnv,
  readJson,
  sendEmail,
  type Attachment,
  type Env,
} from "../../server/email";

interface Document {
  content: string;
  filename?: string;
  type?: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const missing = missingEnv(env, ["SENDGRID_API_KEY", "SENDGRID_SENDER_EMAIL", "HR_EMAIL"]);
  if (missing.length) {
    console.error("Job application: missing environment variables:", missing.join(", "));
    return json({ success: false, message: "Failed to submit application. Please try again." }, 500);
  }

  const body = await readJson(request);
  if (!body || !body.email || !body.firstName || !body.lastName) {
    return json({ success: false, message: "Name and email are required." }, 400);
  }

  // Prepare attachments for SendGrid
  const attachments: Attachment[] = [];
  if (typeof body.resume === "string" && body.resume) {
    attachments.push({
      content: body.resume,
      filename: "resume.pdf",
      type: "application/pdf",
      disposition: "attachment",
    });
  }
  if (Array.isArray(body.additionalDocuments)) {
    (body.additionalDocuments as Document[]).forEach((doc, index) => {
      attachments.push({
        content: doc.content,
        filename: doc.filename || `document_${index + 1}.pdf`,
        type: doc.type || "application/octet-stream",
        disposition: "attachment",
      });
    });
  }

  const { subject, html } = jobApplicationEmail(escapeDeep(body));

  try {
    await sendEmail(env.SENDGRID_API_KEY, {
      to: env.HR_EMAIL,
      from: env.SENDGRID_SENDER_EMAIL,
      subject,
      html,
      attachments,
    });
    return json({ success: true, message: "Application submitted successfully!" });
  } catch (error) {
    console.error("SendGrid Email Error (Job Application):", error);
    return json({ success: false, message: "Failed to submit application. Please try again." }, 500);
  }
};
