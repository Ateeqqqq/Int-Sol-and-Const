import { z } from "zod";
import { ENQUIRY_STATUSES } from "@/models/Enquiry";

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalEmailField = z
  .string()
  .trim()
  .toLowerCase()
  .optional()
  .transform((val) => {
    if (!val || val === "not provided") return undefined;
    return val;
  })
  .pipe(z.string().email("Please enter a valid email address").optional());

const optionalFollowUpDateField = z
  .union([z.string().trim(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null;
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? "INVALID_DATE" : parsed;
  })
  .refine((val) => val !== "INVALID_DATE", {
    message: "Please provide a valid follow-up date",
  });

export const publicLeadInputSchema = z
  .object({
    clientName: optionalTrimmedString(120),
    name: optionalTrimmedString(120),
    phone: z
      .string({ required_error: "Phone number is required" })
      .trim()
      .min(3, "Phone number is required")
      .max(40, "Phone number is too long"),
    email: optionalEmailField,
    locationOrSociety: optionalTrimmedString(160),
    location: optionalTrimmedString(160),
    projectType: optionalTrimmedString(160),
    propertyType: optionalTrimmedString(160),
    service: optionalTrimmedString(160),
    budget: optionalTrimmedString(120),
    estimate: optionalTrimmedString(120),
    requirements: optionalTrimmedString(3000),
    message: optionalTrimmedString(3000),
    source: optionalTrimmedString(120),
  })
  .superRefine((data, ctx) => {
    if (!data.clientName && !data.name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["clientName"],
        message: "Client name is required",
      });
    }
  });

export const adminCreateEnquirySchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Client name must be at least 2 characters")
    .max(120, "Client name must not exceed 120 characters"),
  phone: z
    .string()
    .trim()
    .min(5, "Phone number must be at least 5 characters")
    .max(40, "Phone number must not exceed 40 characters"),
  email: optionalEmailField,
  locationOrSociety: optionalTrimmedString(160),
  projectType: optionalTrimmedString(160),
  budget: optionalTrimmedString(120),
  requirements: optionalTrimmedString(3000),
  source: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : "Admin Manual")),
  status: z.enum(ENQUIRY_STATUSES).default("New"),
  internalNotes: z
    .string()
    .trim()
    .max(4000)
    .optional()
    .transform((val) => val ?? ""),
  followUpDate: optionalFollowUpDateField,
  followUpAction: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((val) => val ?? ""),
});

export const adminUpdateEnquirySchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Client name must be at least 2 characters")
    .max(120)
    .optional(),
  phone: z
    .string()
    .trim()
    .min(5, "Phone number must be at least 5 characters")
    .max(40)
    .optional(),
  email: z
    .union([z.string().trim().toLowerCase(), z.null()])
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined))
    .pipe(z.string().email("Please enter a valid email address").optional()),
  locationOrSociety: z
    .union([z.string().trim().max(160), z.null()])
    .optional()
    .transform((val) => val ?? ""),
  projectType: z
    .union([z.string().trim().max(160), z.null()])
    .optional()
    .transform((val) => val ?? ""),
  budget: z
    .union([z.string().trim().max(120), z.null()])
    .optional()
    .transform((val) => val ?? ""),
  requirements: z
    .union([z.string().trim().max(3000), z.null()])
    .optional()
    .transform((val) => val ?? ""),
  source: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .optional(),
  status: z.enum(ENQUIRY_STATUSES).optional(),
  internalNotes: z
    .union([z.string().trim().max(4000), z.null()])
    .optional()
    .transform((val) => val ?? ""),
  followUpDate: optionalFollowUpDateField,
  followUpAction: z
    .union([z.string().trim().max(500), z.null()])
    .optional()
    .transform((val) => val ?? ""),
});

export const adminLoginSchema = z.object({
  id: z.string().trim().min(1, "Admin ID or Email is required"),
  password: z.string().min(1, "Password is required"),
});
