import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import defaultConfig from "../../../../../public/config.json";

let lastKnownValidConfig = defaultConfig;

function parseJsonResilient(raw) {
  if (!raw || typeof raw !== "string") return null;
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    try {
      // Tolerate trailing commas if config.json was manually edited
      const withoutTrailingCommas = cleaned.replace(/,\s*([}\]])/g, "$1");
      return JSON.parse(withoutTrailingCommas);
    } catch {
      return null;
    }
  }
}

function getRuntimeConfig() {
  const candidatePaths = [
    path.join(process.cwd(), "public", "config.json"),
    path.join(process.cwd(), "EWS_Portal", "public", "config.json"),
    path.resolve(process.cwd(), "..", "public", "config.json"),
  ];

  for (const configPath of candidatePaths) {
    try {
      if (fs.existsSync(configPath)) {
        const parsed = parseJsonResilient(fs.readFileSync(configPath, "utf8"));
        if (parsed && typeof parsed === "object") {
          lastKnownValidConfig = parsed;
          return parsed;
        }
      }
    } catch {
      // Continue to next candidate path or fallback
    }
  }

  return lastKnownValidConfig || defaultConfig;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawEmail = searchParams.get("email") || "";
    const email = rawEmail.trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { isMicrosoft: false, reason: "invalid_email", message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const domain = email.split("@")[1];
    const config = getRuntimeConfig();

    const useMock = config?.API_CONFIG?.USE_MOCK_API === true;

    // 1. If Mock Mode is explicitly enabled in public/config.json
    if (useMock) {
      return NextResponse.json({
        isMicrosoft: true,
        domain,
        type: "Managed",
        federationBrandName: "Microsoft 365 (Mock Mode)",
        message: "Valid Microsoft Account recognized (Mock Mode).",
      });
    }

    // 2. Direct Microsoft Consumer & Enterprise domains from public/config.json
    const directMicrosoftDomains =
      config?.REGISTRATION?.VERIFICATION?.directMicrosoftDomains ||
      defaultConfig?.REGISTRATION?.VERIFICATION?.directMicrosoftDomains ||
      [];

    if (directMicrosoftDomains.some((d) => domain === d || domain.endsWith(`.${d}`))) {
      return NextResponse.json({
        isMicrosoft: true,
        domain,
        type: "MicrosoftAccount",
        federationBrandName: "Microsoft Account",
        message: "Valid Microsoft Account recognized.",
      });
    }

    // 3. Resolve Microsoft Identity Base URL and Endpoints strictly from public/config.json
    const msBaseUrl = (
      config?.API_CONFIG?.BASE_URLS?.MICROSOFT_IDENTITY_API ||
      defaultConfig?.API_CONFIG?.BASE_URLS?.MICROSOFT_IDENTITY_API ||
      ""
    ).replace(/\/+$/, "");
    const credEndpoint =
      config?.API_CONFIG?.ENDPOINTS?.MS_GET_CREDENTIAL_TYPE ||
      defaultConfig?.API_CONFIG?.ENDPOINTS?.MS_GET_CREDENTIAL_TYPE ||
      "";
    const realmEndpoint = (
      config?.API_CONFIG?.ENDPOINTS?.MS_USER_REALM ||
      defaultConfig?.API_CONFIG?.ENDPOINTS?.MS_USER_REALM ||
      ""
    ).replace("{email}", encodeURIComponent(email));

    if (!msBaseUrl || !credEndpoint || !realmEndpoint) {
      return NextResponse.json({
        isMicrosoft: null,
        domain,
        type: "Unverified",
        message: "Microsoft identity endpoints are not configured in config.json.",
      });
    }

    const controller = new AbortController();
    const timeoutMs = config?.API_CONFIG?.TIMEOUT_MS || defaultConfig?.API_CONFIG?.TIMEOUT_MS || 5000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const [credRes, realmRes] = await Promise.all([
        fetch(`${msBaseUrl}${credEndpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            Username: email,
            isOtherIdpSupported: true,
            checkPhones: false,
            isRemoteNGCSupported: true,
            isCookieBannerShown: false,
            isFidoSupported: true,
            originalRequest: "",
          }),
          signal: controller.signal,
          cache: "no-store",
        }),
        fetch(`${msBaseUrl}${realmEndpoint}`, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
          cache: "no-store",
        }),
      ]);

      clearTimeout(timeoutId);

      const credData = credRes.ok ? await credRes.json() : null;
      const realmData = realmRes.ok ? await realmRes.json() : null;

      const nameSpaceType = realmData?.NameSpaceType;
      const brandName = realmData?.FederationBrandName;

      // IfExistsResult: 0 = exists (Work/School or MSA), 5 = exists in MSA, 6 = exists in both Work/School & MSA, 1 = does not exist
      const ifExists = credData?.IfExistsResult;

      if (ifExists === 0 || ifExists === 5 || ifExists === 6) {
        return NextResponse.json({
          isMicrosoft: true,
          domain,
          type: nameSpaceType === "Managed" || nameSpaceType === "Federated" ? nameSpaceType : "MicrosoftAccount",
          federationBrandName: brandName || "Microsoft Account",
          message: brandName
            ? `Registered Microsoft organization account (${brandName}).`
            : "Valid Microsoft Account recognized.",
        });
      }

      if (nameSpaceType === "Managed" || nameSpaceType === "Federated") {
        return NextResponse.json({
          isMicrosoft: true,
          domain,
          type: nameSpaceType,
          federationBrandName: brandName || "Microsoft 365 / Entra ID",
          message: `Registered Microsoft organization account (${brandName || "Microsoft 365"}).`,
        });
      }

      return NextResponse.json({
        isMicrosoft: false,
        domain,
        type: "Unknown",
        message:
          "This email is not registered as a Microsoft or Office 365 account. A Microsoft account is mandatory for XecTec.",
      });
    } catch {
      clearTimeout(timeoutId);
      // Timeout or intranet offline fallback
      return NextResponse.json({
        isMicrosoft: null,
        domain,
        type: "Unverified",
        message: "Could not reach Microsoft identity service. Ensure this email is registered with Microsoft.",
      });
    }
  } catch (err) {
    return NextResponse.json(
      { isMicrosoft: null, error: err.message, message: "Error verifying Microsoft account status." },
      { status: 500 }
    );
  }
}
