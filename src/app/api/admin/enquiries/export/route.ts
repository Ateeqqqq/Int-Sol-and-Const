import { type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { buildEnquiryFilterQuery } from "@/lib/enquiryFilters";
import { Enquiry } from "@/models/Enquiry";

export const dynamic = "force-dynamic";

function sanitizeCsvCell(rawValue: unknown): string {
  const str = rawValue == null ? "" : String(rawValue);
  // Neutralize spreadsheet formula injection characters
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const filterQuery = buildEnquiryFilterQuery({ status, search });
    const enquiries = await Enquiry.find(filterQuery)
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      "Reference ID",
      "Client Name",
      "Phone",
      "Email",
      "Location / Society",
      "Project Type",
      "Budget",
      "Requirements",
      "Source",
      "Status",
      "Follow-Up Date",
      "Follow-Up Action",
      "Internal Notes",
      "Created At",
      "Updated At",
    ];

    const rows = enquiries.map((item) => [
      sanitizeCsvCell(item.referenceId || ""),
      sanitizeCsvCell(item.clientName),
      sanitizeCsvCell(item.phone),
      sanitizeCsvCell(item.email || ""),
      sanitizeCsvCell(item.locationOrSociety || ""),
      sanitizeCsvCell(item.projectType || ""),
      sanitizeCsvCell(item.budget || ""),
      sanitizeCsvCell(item.requirements || ""),
      sanitizeCsvCell(item.source),
      sanitizeCsvCell(item.status),
      sanitizeCsvCell(
        item.followUpDate ? new Date(item.followUpDate).toISOString().split("T")[0] : ""
      ),
      sanitizeCsvCell(item.followUpAction || ""),
      sanitizeCsvCell(item.internalNotes || ""),
      sanitizeCsvCell(item.createdAt ? new Date(item.createdAt).toISOString() : ""),
      sanitizeCsvCell(item.updatedAt ? new Date(item.updatedAt).toISOString() : ""),
    ]);

    const csvContent = [headers.map(sanitizeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
      "\r\n"
    );

    const dateStamp = new Date().toISOString().split("T")[0];

    return new Response(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="enquiries-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[Admin Enquiries Export Error]:", error);
    return new Response(
      JSON.stringify({ success: false, message: "Failed to export CSV." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
