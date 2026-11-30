import { NextResponse } from "next/server";
import { publicLeadInputSchema } from "@/lib/validations/enquiry";
import { processWebsiteEnquiry } from "@/lib/leadService";

export interface LeadRequestBody {
  source?: string;
  name?: string;
  clientName?: string;
  phone?: string;
  email?: string;
  location?: string;
  locationOrSociety?: string;
  propertyType?: string;
  projectType?: string;
  service?: string;
  estimate?: string;
  budget?: string;
  message?: string;
  requirements?: string;
}

export async function POST(request: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    const parsed = publicLeadInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed. Please verify the submitted details.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const { referenceId, enquiry } = await processWebsiteEnquiry({
      clientName: data.clientName || data.name || "Website Visitor",
      phone: data.phone,
      email: data.email,
      locationOrSociety: data.locationOrSociety || data.location,
      projectType: data.projectType || data.propertyType || data.service,
      budget: data.budget || data.estimate,
      requirements: data.requirements || data.message,
      source: data.source || "Website",
    });

    return NextResponse.json(
      {
        success: true,
        referenceId,
        id: String(enquiry._id),
        message: "Lead successfully recorded.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Leads API Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to process lead submission. Please try again.",
      },
      { status: 500 }
    );
  }
}
