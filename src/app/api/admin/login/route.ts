import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  getSessionCookieOptions,
  verifyAdminCredentials,
} from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validations/enquiry";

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

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter both Admin ID and Password.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id, password } = parsed.data;
    const verification = verifyAdminCredentials(id, password);

    if (!verification.valid || !verification.matchedId) {
      return NextResponse.json(
        { success: false, message: "Invalid Admin ID or Password." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(verification.matchedId);
    const response = NextResponse.json({
      success: true,
      adminId: verification.matchedId,
      message: "Signed in successfully.",
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error("[Admin Login Error]:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Authentication error. Please verify server configuration.",
      },
      { status: 500 }
    );
  }
}
