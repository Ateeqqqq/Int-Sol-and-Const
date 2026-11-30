import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { buildEnquiryFilterQuery } from "@/lib/enquiryFilters";
import { adminCreateEnquirySchema } from "@/lib/validations/enquiry";
import { generateReferenceId } from "@/lib/leadService";
import { Enquiry, type EnquiryStatus } from "@/models/Enquiry";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const filterQuery = buildEnquiryFilterQuery({ status, search });

    const [enquiries, statusAgg] = await Promise.all([
      Enquiry.find(filterQuery).sort({ createdAt: -1 }).lean(),
      Enquiry.aggregate<{ _id: EnquiryStatus; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const counts = {
      total: 0,
      new: 0,
      contacted: 0,
      converted: 0,
      lost: 0,
    };

    for (const entry of statusAgg) {
      counts.total += entry.count;
      if (entry._id === "New") counts.new = entry.count;
      else if (entry._id === "Contacted") counts.contacted = entry.count;
      else if (entry._id === "Converted") counts.converted = entry.count;
      else if (entry._id === "Lost") counts.lost = entry.count;
    }

    return NextResponse.json({
      success: true,
      enquiries,
      counts,
    });
  } catch (error) {
    console.error("[Admin Enquiries GET Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch enquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = adminCreateEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed. Please check the highlighted fields.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const enquiry = await Enquiry.create({
      ...parsed.data,
      referenceId: generateReferenceId(),
    });

    return NextResponse.json(
      {
        success: true,
        enquiry,
        message: "Enquiry created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Admin Enquiries POST Error]:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create enquiry." },
      { status: 500 }
    );
  }
}
