import { NextResponse } from "next/server";
import { analyzeTenderFlow } from "@/lib/agents";
import type { Organization } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 300;

const acceptedTypes = new Set(["application/pdf"]);

function parseList(value: unknown): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Gemini is not configured. Add GEMINI_API_KEY to the server environment.",
          code: "GEMINI_NOT_CONFIGURED",
        },
        { status: 503 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("tender");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Select a tender PDF to analyze." },
        { status: 400 },
      );
    }

    if (!acceptedTypes.has(file.type)) {
      return NextResponse.json(
        { error: "TenderTwin currently accepts PDF tender documents." },
        { status: 415 },
      );
    }

    const maxSizeMb = Number(process.env.MAX_TENDER_FILE_MB || 15);
    if (file.size > maxSizeMb * 1024 * 1024) {
      return NextResponse.json(
        { error: "The PDF must be smaller than " + maxSizeMb + " MB." },
        { status: 413 },
      );
    }

    const organization: Organization = {
      name: String(formData.get("organizationName") || "").trim(),
      sector: String(formData.get("sector") || "").trim(),
      capabilities: parseList(formData.get("capabilities")),
      certifications: parseList(formData.get("certifications")),
      regions: parseList(formData.get("regions")),
      notes: String(formData.get("notes") || "").trim(),
    };

    if (!organization.name || !organization.sector) {
      return NextResponse.json(
        { error: "Organization name and sector are required." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const analysis = await analyzeTenderFlow({
      fileName: file.name,
      mimeType: file.type,
      documentBase64: bytes.toString("base64"),
      organization,
    });

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Tender analysis failed", error);
    const message =
      error instanceof Error
        ? error.message
        : "Tender analysis failed unexpectedly.";
    return NextResponse.json(
      {
        error:
          message.includes("429") || message.toLowerCase().includes("quota")
            ? "Gemini quota was exceeded. Wait briefly or check your API quota."
            : "TenderTwin could not complete this analysis. " + message,
      },
      { status: 500 },
    );
  }
}
