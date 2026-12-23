"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  FileText,
  Globe2,
  KeyRound,
  Layers,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import FloatingAiChatbot from "@/components/control-plane/floating-ai-chatbot";
import {
  clearCustomerSession,
  controlPlaneApi,
  formatMinorCurrency,
  loadCustomerSession,
  saveCustomerSession,
} from "@/services/control-plane-api";

export default function CustomerConsole() {
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState("workspaces");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  // OTP Login state when unauthenticated
  const [loginEmail, setLoginEmail] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [devCode, setDevCode] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // Console data
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWsId, setSelectedWsId] = useState("");
  const [entitlements, setEntitlements] = useState(null);
  const [members, setMembers] = useState([]);
  const [ssoProviders, setSsoProviders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [poByQuoteId, setPoByQuoteId] = useState({});
  const [invoices, setInvoices] = useState([]);
  const [wireRefByInv, setWireRefByInv] = useState({});
  const [newScimToken, setNewScimToken] = useState("");

  // Forms
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("member");
  const [domainInput, setDomainInput] = useState("");
  const [claimedDomain, setClaimedDomain] = useState(null);
  const [idpIssuer, setIdpIssuer] = useState("");
  const [idpClientId, setIdpClientId] = useState("");

  useEffect(() => {
    const existing = loadCustomerSession();
    if (existing?.accessToken) {
      setSession(existing);
    }
  }, []);

  const refreshConsole = useCallback(
    async (activeSession) => {
      if (!activeSession?.accessToken || !activeSession?.organizationId) return;
      setLoading(true);
      setError(null);
      try {
        const [wsList, idps, quoteList, invList] = await Promise.all([
          controlPlaneApi.listOrgWorkspaces(activeSession.organizationId, {
            token: activeSession.accessToken,
          }),
          controlPlaneApi.listOrgSsoProviders(activeSession.organizationId, {
            token: activeSession.accessToken,
          }),
          controlPlaneApi
            .listOrgQuotes(activeSession.organizationId, { token: activeSession.accessToken })
            .catch(() => []),
          controlPlaneApi
            .listOrgInvoices(activeSession.organizationId, { token: activeSession.accessToken })
            .catch(() => []),
        ]);
        setWorkspaces(wsList);
        setSsoProviders(idps);
        setQuotes(quoteList);
        setInvoices(invList);
        const wsId = activeSession.workspaceId || wsList[0]?.id || "";
        if (wsId) {
          setSelectedWsId(wsId);
          const [ent, mem] = await Promise.all([
            controlPlaneApi
              .getWorkspaceEntitlements(wsId, { token: activeSession.accessToken })
              .catch(() => null),
            controlPlaneApi.listWorkspaceMembers(wsId, { token: activeSession.accessToken }),
          ]);
          setEntitlements(ent);
          setMembers(mem);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (session?.accessToken && session?.organizationId) {
      refreshConsole(session);
    }
  }, [session, refreshConsole]);

  async function handleLoginSendOtp(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await controlPlaneApi.sendOtp({ email: loginEmail, purpose: "console_login" });
      setChallengeId(res.challengeId);
      if (res.devCode) setDevCode(res.devCode);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLoginVerify(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await controlPlaneApi.verifyOtp({
        challengeId,
        email: loginEmail,
        code: otpCode,
      });
      const next = {
        userId: res.userId,
        email: res.email,
        accessToken: res.accessToken,
      };
      saveCustomerSession(next);
      setSession(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMember(e) {
    e.preventDefault();
    if (!selectedWsId || !session) return;
    setError(null);
    setNotice(null);
    try {
      await controlPlaneApi.addWorkspaceMember(
        selectedWsId,
        {
          email: newMemberEmail,
          fullName: newMemberName,
          role: newMemberRole,
          seatConsuming: newMemberRole !== "billing_admin",
        },
        { token: session.accessToken }
      );
      setNewMemberEmail("");
      setNewMemberName("");
      setNotice("Member added and synced to regional Outbox.");
      await refreshConsole(session);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClaimDomain(e) {
    e.preventDefault();
    if (!session?.organizationId) return;
    setError(null);
    setNotice(null);
    try {
      const dom = await controlPlaneApi.claimOrgDomain(
        session.organizationId,
        { domain: domainInput, verificationMethod: "dns_txt" },
        { token: session.accessToken }
      );
      setClaimedDomain(dom);
      setDomainInput("");
      setNotice(`DNS TXT record generated for ${dom.domain}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleVerifyClaimedDomain() {
    if (!claimedDomain || !session?.organizationId) return;
    setError(null);
    try {
      const verified = await controlPlaneApi.verifyOrgDomain(
        session.organizationId,
        claimedDomain.id,
        { proofToken: claimedDomain.dnsTxtRecord, ssoEnforced: true },
        { token: session.accessToken }
      );
      setClaimedDomain(verified);
      setNotice(`Domain ${verified.domain} verified with SSO enforcement enabled.`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAcceptQuote(quoteId) {
    if (!session?.organizationId) return;
    setError(null);
    setNotice(null);
    try {
      const res = await controlPlaneApi.acceptOrgQuote(
        session.organizationId,
        quoteId,
        { poNumber: poByQuoteId[quoteId] || null, acceptTerms: true },
        { token: session.accessToken }
      );
      setNotice(res.nextAction || "Quote accepted.");
      await refreshConsole(session);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmitWire(inv) {
    if (!session?.accessToken) return;
    const txnRef = (wireRefByInv[inv.id] || "").trim();
    if (txnRef.length < 3) {
      setError("Enter your bank wire / UTR transaction reference.");
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await controlPlaneApi.submitInvoiceWire(
        inv.id,
        {
          method: "BankTransfer",
          transactionRef: txnRef,
          claimedAmountMinor: inv.balanceDueMinor || inv.totalMinor,
        },
        { token: session.accessToken }
      );
      setNotice(`Wire reference ${txnRef} submitted for Finance Maker-Checker verification.`);
      await refreshConsole(session);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGenerateScimToken() {
    if (!selectedWsId || !session?.accessToken) return;
    setError(null);
    try {
      const res = await controlPlaneApi.createScimToken(selectedWsId, {
        token: session.accessToken,
      });
      setNewScimToken(res.rawToken);
      setNotice("SCIM 2.0 Bearer token created — copy it now (shown only once).");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSsoProvider(e) {
    e.preventDefault();
    if (!session?.organizationId) return;
    setError(null);
    try {
      await controlPlaneApi.createOrgSsoProvider(
        session.organizationId,
        {
          protocol: "oidc",
          providerName: "entra_id",
          issuerUrl: idpIssuer,
          clientId: idpClientId || null,
          secretConfig: { configuredViaConsole: true },
        },
        { token: session.accessToken }
      );
      setIdpIssuer("");
      setIdpClientId("");
      setNotice("OIDC Identity Provider saved with AES-256-GCM encrypted config.");
      await refreshConsole(session);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!session?.accessToken) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-14">
        <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">EWS Customer Console</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in with your verified email to manage workspaces, seats, domains, and SSO.
          </p>
          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </div>
          )}
          {!challengeId ? (
            <form onSubmit={handleLoginSendOtp} className="mt-5 space-y-4">
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Send Sign-In Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginVerify} className="mt-5 space-y-4">
              {devCode && (
                <div className="rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-800">
                  Dev OTP: <code className="font-mono font-bold">{devCode}</code>
                </div>
              )}
              <input
                type="text"
                required
                pattern="\d{6}"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="6-digit code"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Enter Console
              </button>
            </form>
          )}
          <div className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            New to EWS?{" "}
            <Link href="/signup" className="font-medium text-indigo-600 hover:underline">
              Launch a Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeWs = workspaces.find((w) => w.id === selectedWsId) || workspaces[0] || null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">EWS Customer Console</h1>
            <p className="text-xs text-slate-500">{session.email}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" /> New Workspace
            </Link>
            <button
              type="button"
              onClick={() => refreshConsole(session)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                clearCustomerSession();
                setSession(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-6 py-6">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        <div className="flex gap-2 rounded-lg bg-slate-200/70 p-1 w-fit">
          {[
            { id: "workspaces", label: "Workspaces & Entitlements", icon: Layers },
            { id: "quotes", label: `Quotes & POs (${quotes.length})`, icon: FileText },
            { id: "invoices", label: `Invoices (${invoices.length})`, icon: CreditCard },
            { id: "members", label: "Members & Seats", icon: Users },
            { id: "access", label: "Domains & Enterprise SSO", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                  tab === item.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === "workspaces" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {workspaces.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <p className="text-sm text-slate-600">
                    No workspaces provisioned yet in this session.
                  </p>
                  <Link
                    href="/signup"
                    className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                  >
                    Provision Your First Workspace
                  </Link>
                </div>
              ) : (
                workspaces.map((ws) => (
                  <div
                    key={ws.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-semibold text-slate-900">{ws.slug}</h2>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                            {ws.status}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {ws.residencyZone}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {ws.workspaceUrl || "Pending Data Plane assignment"}
                        </p>
                      </div>
                      <div className="text-right text-xs text-slate-600">
                        <div className="font-semibold text-slate-900">
                          {ws.activeSeats} / {ws.seatLimit} seats used
                        </div>
                        <div>{ws.environment}</div>
                      </div>
                    </div>

                    {ws.provisioningSteps?.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Provisioning Saga Timeline
                        </p>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {ws.provisioningSteps.map((s) => (
                            <div
                              key={`${ws.id}-${s.stepOrder}`}
                              className="flex items-center gap-2 text-xs text-slate-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span>{s.stepCode}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <KeyRound className="h-4 w-4 text-indigo-600" />
                Live Ed25519 Entitlements
              </div>
              {entitlements ? (
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Snapshot Version</dt>
                    <dd className="font-mono font-medium">v{entitlements.snapshotVersion}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Seat Limit</dt>
                    <dd className="font-medium">{entitlements.seatLimit}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Storage Quota</dt>
                    <dd className="font-medium">{entitlements.storageQuotaGb} GB</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Signing Key ID</dt>
                    <dd className="font-mono text-xs">{entitlements.signingKid}</dd>
                  </div>
                  <div className="border-t border-slate-100 pt-2">
                    <dt className="mb-1.5 text-xs font-medium text-slate-500">Active Features</dt>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(entitlements.featuresJsonb || {}).map(([k, v]) => (
                        <span
                          key={k}
                          className={`rounded-md px-2 py-0.5 text-xs ${
                            v
                              ? "bg-indigo-50 text-indigo-700"
                              : "bg-slate-100 text-slate-400 line-through"
                          }`}
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  Entitlement snapshot appears once workspace provisioning completes.
                </p>
              )}
            </div>
          </div>
        )}

        {tab === "quotes" && (
          <div className="space-y-4">
            {quotes.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                No enterprise quotes issued to this organization yet.
              </div>
            ) : (
              quotes.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold text-slate-900">
                          {q.quoteNumber}
                        </h2>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          {q.status}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                          Terms: {q.paymentTerms}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {q.planCode.toUpperCase()} · {q.seats} seats · {q.contractTermMonths} mo
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-slate-900">
                        {formatMinorCurrency(q.totalMinor, q.currencyCode)}
                      </div>
                      <div className="text-xs text-slate-500">
                        Incl. {q.taxName} ({(q.taxRateBps / 100).toFixed(2)}%)
                      </div>
                    </div>
                  </div>

                  {q.lineItems?.length > 0 && (
                    <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                      {q.lineItems.map((line) => (
                        <div key={line.id} className="flex justify-between py-1.5 text-slate-700">
                          <span>{line.description}</span>
                          <span className="font-mono">
                            {formatMinorCurrency(line.lineTotalMinor, q.currencyCode)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {q.status === "IssuedToBuyer" && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                      <input
                        type="text"
                        value={poByQuoteId[q.id] || ""}
                        onChange={(e) =>
                          setPoByQuoteId((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Purchase Order # (e.g. PO-2026-0091)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleAcceptQuote(q.id)}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                      >
                        Accept Quote & Activate
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "invoices" && (
          <div className="space-y-4">
            {invoices.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                No enterprise invoices issued yet.
              </div>
            ) : (
              invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-mono text-base font-semibold text-slate-900">
                          {inv.invoiceNumber}
                        </h2>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {inv.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Due {new Date(inv.dueUtc).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-semibold text-slate-900">
                        {formatMinorCurrency(inv.totalMinor, inv.currencyCode)}
                      </div>
                      <div className="text-xs text-amber-700">
                        Balance due: {formatMinorCurrency(inv.balanceDueMinor, inv.currencyCode)}
                      </div>
                    </div>
                  </div>
                  {inv.balanceDueMinor > 0 && inv.status !== "Voided" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <input
                        type="text"
                        value={wireRefByInv[inv.id] || ""}
                        onChange={(e) =>
                          setWireRefByInv((prev) => ({ ...prev, [inv.id]: e.target.value }))
                        }
                        placeholder="Bank Wire / UTR Reference (e.g. UTR-HDFC-123456)"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleSubmitWire(inv)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                      >
                        Submit Wire Ref
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "members" && activeWs && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Workspace Members ({activeWs.activeSeats} / {activeWs.seatLimit} seats)
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <div className="font-medium text-slate-900">{m.fullName}</div>
                      <div className="text-xs text-slate-500">{m.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                        {m.role}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700">
                        {m.seatConsuming ? "Seat" : "Observer"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddMember}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm h-fit"
            >
              <h3 className="text-sm font-semibold text-slate-900">Add Member</h3>
              <input
                type="text"
                required
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="email"
                required
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                placeholder="member@company.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="member">Member (consumes seat)</option>
                <option value="workspace_admin">Workspace Admin (consumes seat)</option>
                <option value="billing_admin">Billing Admin (observer)</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Add & Sync to DMS
              </button>
            </form>
          </div>
        )}

        {tab === "access" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Globe2 className="h-4 w-4 text-indigo-600" />
                Verified Corporate Domains (DNS TXT)
              </div>
              <form onSubmit={handleClaimDomain} className="mt-4 flex gap-2">
                <input
                  type="text"
                  required
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="acme.com"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                >
                  Claim
                </button>
              </form>
              {claimedDomain && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-800">
                    {claimedDomain.domain} — {claimedDomain.status}
                  </div>
                  <code className="mt-1 block break-all rounded bg-white p-2 font-mono text-slate-700">
                    {claimedDomain.dnsTxtRecord}
                  </code>
                  {claimedDomain.status !== "Verified" && (
                    <button
                      type="button"
                      onClick={handleVerifyClaimedDomain}
                      className="mt-2 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Verify DNS TXT & Enforce SSO
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Enterprise Identity Providers ({ssoProviders.length})
              </div>
              <form onSubmit={handleAddSsoProvider} className="mt-4 space-y-3">
                <input
                  type="url"
                  required
                  value={idpIssuer}
                  onChange={(e) => setIdpIssuer(e.target.value)}
                  placeholder="https://login.microsoftonline.com/<tenant-id>/v2.0"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={idpClientId}
                  onChange={(e) => setIdpClientId(e.target.value)}
                  placeholder="OIDC Client ID"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
                >
                  Save Entra ID OIDC Provider
                </button>
              </form>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    SCIM 2.0 Directory Sync (/scim/v2/Users)
                  </span>
                  <button
                    type="button"
                    onClick={handleGenerateScimToken}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    Generate SCIM Token
                  </button>
                </div>
                {newScimToken && (
                  <code className="mt-2 block break-all rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] text-emerald-300">
                    {newScimToken}
                  </code>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <FloatingAiChatbot routeContext="/console" />
    </div>
  );
}
