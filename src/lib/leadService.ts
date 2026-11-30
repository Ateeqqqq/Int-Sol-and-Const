import { connectToDatabase } from "@/lib/mongodb";
import { sendEnquiryNotificationEmail } from "@/lib/mailer";
import { Enquiry } from "@/models/Enquiry";

export interface NormalizedLeadInput {
  clientName: string;
  phone: string;
  email?: string;
  locationOrSociety?: string;
  projectType?: string;
  budget?: string;
  requirements?: string;
  source: string;
}

export function generateReferenceId(): string {
  return `IS-HYD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Persists a website enquiry to MongoDB Atlas and triggers non-blocking
 * admin email notification + optional Google Sheets webhook forwarding.
 */
export async function processWebsiteEnquiry(input: NormalizedLeadInput) {
  const referenceId = generateReferenceId();

  await connectToDatabase();

  const savedEnquiry = await Enquiry.create({
    clientName: input.clientName,
    phone: input.phone,
    email: input.email,
    locationOrSociety: input.locationOrSociety,
    projectType: input.projectType,
    budget: input.budget,
    requirements: input.requirements,
    source: input.source || "Website",
    status: "New",
    referenceId,
  });

  // Fire email notification safely without ever failing the lead save
  await sendEnquiryNotificationEmail({
    clientName: input.clientName,
    phone: input.phone,
    email: input.email,
    locationOrSociety: input.locationOrSociety,
    projectType: input.projectType,
    budget: input.budget,
    requirements: input.requirements,
    source: input.source,
    referenceId,
  });

  // Preserve existing Google Sheets webhook integration if configured
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    const webhookPayload = {
      referenceId,
      timestamp: new Date().toISOString(),
      source: input.source,
      name: input.clientName,
      phone: input.phone,
      email: input.email || "Not provided",
      location: input.locationOrSociety || "Hyderabad",
      propertyType: input.projectType || "Residential",
      estimate: input.budget || "N/A",
      message: input.requirements || "General Inquiry",
    };

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(webhookPayload),
        redirect: "follow",
      });

      if (!response.ok) {
        console.warn(
          `[Lead Service Warning]: Webhook responded with status ${response.status}: ${response.statusText}`
        );
      }
    } catch (webhookError) {
      console.error("[Lead Service Warning]: Failed to reach Google Sheets Webhook:", webhookError);
    }
  }

  return {
    referenceId,
    enquiry: savedEnquiry,
  };
}
