"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe2,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import FloatingAiChatbot from "@/components/control-plane/floating-ai-chatbot";
import {
  controlPlaneApi,
  createIdempotencyKey,
  formatMinorCurrency,
  saveCustomerSession,
} from "@/services/control-plane-api";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export default function PlgSignupFlow() {
  const [step, setStep] = useState(1); // 1: Email/OTP, 2: Workspace & Plan, 3: Result
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Step 1 — Identity & Home-Realm
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [homeRealm, setHomeRealm] = useState(null);
  const [challengeId, setChallengeId] = useState("");
  const [devCode, setDevCode] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [session, setSession] = useState(null);

  // Step 2 — Catalog, Residency & Workspace
  const [plans, setPlans] = useState([]);
  const [cells, setCells] = useState([]);
  const [orgName, setOrgName] = useState("");
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  const [accountSegment, setAccountSegment] = useState("individual_plg");
  const [planCode, setPlanCode] = useState("free");
  const [seats, setSeats] = useState(1);
  const [billingInterval, setBillingInterval] = useState("monthly");
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [selectedCellCode, setSelectedCellCode] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [idempotencyKey] = useState(() => createIdempotencyKey());

  // Step 3 — Provisioning Result
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const [plansData, cellsData] = await Promise.all([
          controlPlaneApi.listPlans(currencyCode),
          controlPlaneApi.listRegionCells(),
        ]);
        if (!active) return;
        setPlans(plansData.filter((p) => p.isSelfServeEligible));
        setCells(cellsData);
        if (cellsData.length > 0 && !selectedCellCode) {
          setSelectedCellCode(cellsData[0].cellCode);
        }
      } catch {
        // Catalog errors will surface interactively if backend is offline
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, [currencyCode, selectedCellCode]);

  const selectedCell = cells.find((c) => c.cellCode === selectedCellCode) || null;

  useEffect(() => {
    if (step !== 2 || !selectedCell) return;
    let active = true;
    async function fetchEstimate() {
      try {
        const est = await controlPlaneApi.estimatePrice({
          planCode,
          seats: Number(seats) || 1,
          billingInterval,
          currencyCode,
          countryCode: selectedCell.countryCode,
        });
        if (active) setEstimate(est);
      } catch {
        if (active) setEstimate(null);
      }
    }
    fetchEstimate();
    return () => {
      active = false;
    };
  }, [step, planCode, seats, billingInterval, currencyCode, selectedCell]);

  async function handleSendOtp(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const realm = await controlPlaneApi.discoverHomeRealm(email);
      setHomeRealm(realm);
      if (realm.authMode === "enterprise_sso" && realm.ssoEnforced) {
        setLoading(false);
        return;
      }
      const otpRes = await controlPlaneApi.sendOtp({
        email,
        fullName: fullName || undefined,
        purpose: "signup",
      });
      setChallengeId(otpRes.challengeId);
      if (otpRes.devCode) setDevCode(otpRes.devCode);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const verified = await controlPlaneApi.verifyOtp({
        challengeId,
        email,
        code: otpCode,
        fullName: fullName || undefined,
      });
      const nextSession = {
        userId: verified.userId,
        email: verified.email,
        fullName: fullName || verified.email.split("@")[0],
        accessToken: verified.accessToken,
      };
      setSession(nextSession);
      saveCustomerSession(nextSession);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleProvisionWorkspace(e) {
    e.preventDefault();
    if (!selectedCell || !session) return;
    setError(null);
    setLoading(true);
    try {
      const signupRes = await controlPlaneApi.plgSignup(
        {
          organizationName: orgName,
          accountSegment,
          countryCode: selectedCell.countryCode,
          workspaceSlug: workspaceSlug || slugify(orgName),
          cellCode: selectedCell.cellCode,
          residencyZone: selectedCell.residencyZone,
          planCode,
          seats: Number(seats) || 1,
          billingInterval,
          currencyCode,
        },
        { token: session.accessToken, idempotencyKey }
      );
      const updatedSession = {
        ...session,
        organizationId: signupRes.organizationId,
        workspaceId: signupRes.workspaceId,
      };
      setSession(updatedSession);
      saveCustomerSession(updatedSession);
      setResult(signupRes);
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Enterprise Control Plane — Instant Self-Serve
            </span>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
              Launch your EWS Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verified identity, data-residency pinning, and live Ed25519 entitlements in seconds.
            </p>
          </div>
          <Link
            href="/console"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Customer Console
          </Link>
        </div>

        {/* Stepper */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          {[
            { num: 1, label: "Verify Identity" },
            { num: 2, label: "Region & Plan" },
            { num: 3, label: "Live Workspace" },
          ].map((s) => (
            <div
              key={s.num}
              className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                step === s.num
                  ? "border-indigo-500 bg-indigo-50/70 text-indigo-900"
                  : step > s.num
                  ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {s.num}. {s.label}
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* STEP 1: Identity & Home-Realm */}
        {step === 1 && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            {!challengeId ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Full Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@company.com"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {homeRealm?.authMode === "enterprise_sso" && homeRealm.ssoEnforced && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <div className="flex items-center gap-2 font-semibold">
                      <ShieldCheck className="h-4 w-4" />
                      Enterprise SSO Enforced for {homeRealm.organizationName}
                    </div>
                    <p className="mt-1 text-amber-800">
                      Your corporate domain <strong>{homeRealm.domain}</strong> requires SSO login.
                      Sign in through your organization&apos;s Identity Provider instead of creating
                      a separate workspace.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Continue with Email Verification
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Enter the 6-digit verification code sent to <strong>{email}</strong>.
                </p>
                {devCode && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs text-indigo-800">
                    Dev Mode OTP Code: <code className="font-mono font-bold">{devCode}</code>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700">6-Digit Code</label>
                  <input
                    type="text"
                    required
                    pattern="\d{6}"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-base tracking-widest text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
                  Verify & Continue
                </button>
              </form>
            )}
          </div>
        )}

        {/* STEP 2: Workspace, Residency Cell & Plan */}
        {step === 2 && (
          <form
            onSubmit={handleProvisionWorkspace}
            className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">Organization Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={orgName}
                  onChange={(e) => {
                    setOrgName(e.target.value);
                    if (!workspaceSlug) setWorkspaceSlug(slugify(e.target.value));
                  }}
                  placeholder="Acme Digital Pvt Ltd"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Workspace Slug</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={workspaceSlug}
                  onChange={(e) => setWorkspaceSlug(slugify(e.target.value))}
                  placeholder="acme-digital"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Data Residency Region Cell
                </label>
                <select
                  value={selectedCellCode}
                  onChange={(e) => setSelectedCellCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                >
                  {cells.map((c) => (
                    <option key={c.cellCode} value={c.cellCode}>
                      {c.regionName} ({c.residencyZone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Account Segment</label>
                <select
                  value={accountSegment}
                  onChange={(e) => setAccountSegment(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                >
                  <option value="individual_plg">Individual Self-Serve</option>
                  <option value="smb_plg">Team / SMB Self-Serve</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Plan</label>
                <select
                  value={planCode}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPlanCode(next);
                    const matched = plans.find((p) => p.code === next);
                    if (matched && seats < matched.minSeats) setSeats(matched.minSeats);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {plans.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Seats</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Billing</label>
                <select
                  value={billingInterval}
                  onChange={(e) => setBillingInterval(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="monthly">Monthly</option>
                  <option value="annual">Annual</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Currency</label>
                <select
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="USD">USD</option>
                  <option value="INR">INR</option>
                  <option value="THB">THB</option>
                </select>
              </div>
            </div>

            {estimate && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatMinorCurrency(estimate.subtotalMinor, estimate.currencyCode)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-slate-600">
                  <span>
                    Tax ({estimate.taxName} {(estimate.taxRateBps / 100).toFixed(2)}%)
                  </span>
                  <span>{formatMinorCurrency(estimate.taxMinor, estimate.currencyCode)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
                  <span>Authoritative Total</span>
                  <span>{formatMinorCurrency(estimate.totalMinor, estimate.currencyCode)}</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <Link
                href="/enterprise"
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                Need Gold / Custom Enterprise Quote (PO / Net-30)?
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Building2 className="h-4 w-4" />
                )}
                {planCode === "free" ? "Provision Free Workspace Now" : "Proceed to Checkout"}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Provisioned / Checkout Result */}
        {step === 3 && result && (
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 text-emerald-600" />
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {result.status === "Active"
                    ? "Your Workspace is Live!"
                    : "Checkout Ready — Complete Payment to Activate"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {result.workspaceUrl
                    ? `Provisioned at ${result.workspaceUrl}`
                    : "Complete Stripe Checkout to automatically trigger your regional provisioning saga."}
                </p>
              </div>
            </div>

            {result.provisioningSteps?.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Provisioning Saga Steps
                </p>
                <ul className="space-y-1.5 text-sm">
                  {result.provisioningSteps.map((s) => (
                    <li key={s.stepOrder} className="flex items-center justify-between">
                      <span className="text-slate-700">
                        {s.stepOrder}. {s.stepCode}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {s.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {result.checkoutUrl && (
                <a
                  href={result.checkoutUrl}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Open Checkout <ArrowRight className="h-4 w-4" />
                </a>
              )}
              <Link
                href="/console"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                <Globe2 className="h-4 w-4" />
                Open Customer Console
              </Link>
            </div>
          </div>
        )}
      </div>
      <FloatingAiChatbot routeContext="/signup" />
    </div>
  );
}
