import type { QueryFilter } from "mongoose";
import { ENQUIRY_STATUSES, type EnquiryStatus, type IEnquiry } from "@/models/Enquiry";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildEnquiryFilterQuery(params: {
  status?: string | null;
  search?: string | null;
}): QueryFilter<IEnquiry> {
  const query: QueryFilter<IEnquiry> = {};
  const trimmedStatus = params.status?.trim();

  if (
    trimmedStatus &&
    trimmedStatus !== "All" &&
    (ENQUIRY_STATUSES as readonly string[]).includes(trimmedStatus)
  ) {
    query.status = trimmedStatus as EnquiryStatus;
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    const pattern = new RegExp(escapeRegex(trimmedSearch), "i");
    query.$or = [
      { clientName: pattern },
      { phone: pattern },
      { email: pattern },
      { locationOrSociety: pattern },
      { projectType: pattern },
      { budget: pattern },
      { requirements: pattern },
      { source: pattern },
      { referenceId: pattern },
    ];
  }

  return query;
}
