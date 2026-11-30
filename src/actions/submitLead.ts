"use server";

import { contactFormSchema, type ContactFormData } from "@/lib/validations/contact";
import { processWebsiteEnquiry } from "@/lib/leadService";

export interface SubmitLeadResponse {
  success: boolean;
  message: string;
  referenceId?: string;
  errors?: Partial<Record<keyof ContactFormData, string[]>>;
}

/**
 * Server Action: submitLead
 *
 * Receives, validates, persists to MongoDB, dispatches admin email alerts,
 * and forwards to the optional Google Sheets webhook.
 */
export async function submitLead(formData: ContactFormData): Promise<SubmitLeadResponse> {
  try {
    const validationResult = contactFormSchema.safeParse(formData);

    if (!validationResult.success) {
      return {
        success: false,
        message: "Validation failed. Please verify the highlighted details.",
        errors: validationResult.error.flatten().fieldErrors,
      };
    }

    const leadData = validationResult.data;

    const { referenceId } = await processWebsiteEnquiry({
      clientName: leadData.fullName,
      phone: leadData.phoneNumber,
      email: leadData.email,
      locationOrSociety: "Hyderabad",
      projectType: leadData.projectType,
      budget: "Custom Scope",
      requirements: leadData.projectDetails || "No message provided",
      source: "Contact Form / Concierge Intake",
    });

    return {
      success: true,
      message:
        "Thank you. Your consultation request has been received. Our principal design consultant will contact you within 24 hours.",
      referenceId,
    };
  } catch (error) {
    console.error("[Concierge Server Action Error]:", error);
    return {
      success: false,
      message:
        "An unexpected system interruption occurred. Please contact our studio desk directly.",
    };
  }
}
