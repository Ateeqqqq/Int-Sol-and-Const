import nodemailer from "nodemailer";

export interface EnquiryNotificationPayload {
  clientName: string;
  phone: string;
  email?: string;
  locationOrSociety?: string;
  projectType?: string;
  budget?: string;
  requirements?: string;
  source?: string;
  referenceId?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Sends a notification email to ADMIN_NOTIFICATION_EMAIL when a new website enquiry arrives.
 * Wrapped safely so missing SMTP config or mail delivery errors never block saving a lead.
 */
export async function sendEnquiryNotificationEmail(
  payload: EnquiryNotificationPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  try {
    const host = process.env.SMTP_HOST?.trim();
    const portRaw = process.env.SMTP_PORT?.trim();
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS?.trim();
    const recipient = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();

    if (!host || !user || !pass || !recipient) {
      console.warn(
        "[Mailer Warning]: SMTP or ADMIN_NOTIFICATION_EMAIL not configured; skipping email alert."
      );
      return { sent: false, skipped: true };
    }

    const port = portRaw ? Number(portRaw) : 465;
    const transporter = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 465,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });

    const rows: Array<[string, string]> = [
      ["Client Name", payload.clientName],
      ["Phone", payload.phone],
      ["Email", payload.email || "Not provided"],
      ["Location / Society", payload.locationOrSociety || "Not specified"],
      ["Project Type / Service", payload.projectType || "Not specified"],
      ["Budget / Estimate", payload.budget || "Not specified"],
      ["Source", payload.source || "Website"],
      ["Reference ID", payload.referenceId || "N/A"],
      ["Requirements", payload.requirements || "None"],
    ];

    const htmlRows = rows
      .map(
        ([label, val]) => `
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #ececec;font-weight:600;color:#1A1A1A;width:190px;vertical-align:top;">${escapeHtml(label)}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #ececec;color:#333333;white-space:pre-wrap;">${escapeHtml(val)}</td>
          </tr>
        `
      )
      .join("");

    const textBody = rows.map(([label, val]) => `${label}: ${val}`).join("\n");

    await transporter.sendMail({
      from: `"Interior Solutions & Constructions" <${user}>`,
      to: recipient,
      replyTo: payload.email || undefined,
      subject: `New Enquiry: ${payload.clientName} (${payload.projectType || payload.source || "Website"})`,
      text: `New Website Enquiry Received\n\n${textBody}`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;background:#ffffff;color:#1A1A1A;max-width:640px;margin:0 auto;border:1px solid #e5e5e5;border-top:4px solid #C19B6C;">
          <div style="padding:24px 28px;background:#1A1A1A;color:#FFFFFF;">
            <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C19B6C;font-weight:700;">
              Interior Solutions &amp; Constructions
            </div>
            <h2 style="margin:6px 0 0;font-size:20px;font-weight:700;color:#FFFFFF;">
              New Client Enquiry Received
            </h2>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            ${htmlRows}
          </table>
          <div style="padding:16px 28px;background:#FAFAFA;font-size:12px;color:#666666;">
            Review and manage this enquiry from your private Admin Dashboard.
          </div>
        </div>
      `,
    });

    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown mailer error";
    console.error("[Mailer Error]: Failed to send enquiry notification email:", error);
    return { sent: false, error: message };
  }
}
