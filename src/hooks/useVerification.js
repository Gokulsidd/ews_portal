"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { sendVerification, verifyCode, resendVerification } from "@/services/api";

const DEFAULT_RESEND = 60;

const INITIAL = {
  status: "idle", // idle | sending | sent | verifying | verified
  secretId: null,
  verificationId: null,
  boundValue: null, // the value the current challenge was issued for
  resendAt: 0,
  expiresAt: 0,
  error: null, // { kind, code, message }
  notice: "",
};

function extractVerificationId(resData) {
  if (!resData) return null;
  if (typeof resData.data === "object" && resData.data !== null && resData.data.verificationId) {
    return resData.data.verificationId;
  }
  if (typeof resData.data === "string" && resData.data.trim()) {
    return resData.data.trim();
  }
  return resData.verificationId || resData.secretId || null;
}

/**
 * Backend-driven verification for one channel (email or phone).
 * Tracks `verificationId` issued by `/send` and passes `{ verificationId, code }` to `/verify`.
 */
export default function useVerification(kind, initialVerified = null) {
  const [state, setState] = useState(() => {
    if (initialVerified?.email && initialVerified?.verificationId) {
      return {
        ...INITIAL,
        status: "verified",
        secretId: initialVerified.verificationId,
        verificationId: initialVerified.verificationId,
        boundValue: initialVerified.email,
        notice: "Email verified.",
      };
    }
    return INITIAL;
  });
  const [now, setNow] = useState(() => Date.now());
  const inFlight = useRef(false);

  // Tick only while a countdown is relevant.
  const ticking = state.status === "sent" || state.status === "verifying";
  useEffect(() => {
    if (!ticking) return undefined;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [ticking]);

  const reset = useCallback(() => {
    inFlight.current = false;
    setState(INITIAL);
  }, []);

  const adoptVerified = useCallback((value, verificationId) => {
    if (!value || !verificationId) return;
    inFlight.current = false;
    setState({
      ...INITIAL,
      status: "verified",
      secretId: verificationId,
      verificationId,
      boundValue: value,
      notice: "Email verified.",
    });
  }, []);

  const applyChallenge = useCallback((res, value, notice) => {
    const d = res.data || {};
    const inner = typeof d.data === "object" && d.data !== null ? d.data : {};
    const verificationId = extractVerificationId(d);
    const stamp = Date.now();
    const resendAfter =
      typeof inner.resendAfter === "number"
        ? inner.resendAfter
        : typeof d.resendAfter === "number"
          ? d.resendAfter
          : DEFAULT_RESEND;
    const expiresIn =
      typeof inner.expiresIn === "number"
        ? inner.expiresIn
        : typeof d.expiresIn === "number"
          ? d.expiresIn
          : 0;

    setNow(stamp);
    setState({
      status: "sent",
      secretId: verificationId,
      verificationId,
      boundValue: value,
      resendAt: stamp + resendAfter * 1000,
      expiresAt: expiresIn > 0 ? stamp + expiresIn * 1000 : 0,
      error: null,
      notice: notice || d.message || "",
    });
  }, []);

  const send = useCallback(
    async (value) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState((s) => ({ ...s, status: "sending", error: null, notice: "" }));
      const res = await sendVerification(kind, value);
      inFlight.current = false;

      const verificationId = extractVerificationId(res.data);

      if (res.ok && res.data?.code === "ALREADY_VERIFIED") {
        setState({
          ...INITIAL,
          status: "verified",
          secretId: verificationId,
          verificationId,
          boundValue: value,
          notice: res.data?.message || "Already verified.",
        });
        return;
      }

      if (res.ok && verificationId) {
        applyChallenge(res, value);
      } else {
        setState((s) => ({
          ...INITIAL,
          error: res.ok
            ? { kind: "delivery", message: res.data?.message || "We couldn't start verification. Please try again." }
            : res.error,
          boundValue: s.boundValue,
        }));
      }
    },
    [kind, applyChallenge]
  );

  const resend = useCallback(
    async (value) => {
      const activeId = state.verificationId || state.secretId;
      if (inFlight.current || !activeId) return;
      inFlight.current = true;
      const previous = state;
      setState((s) => ({ ...s, status: "sending", error: null, notice: "" }));
      const res = await resendVerification(kind, activeId, value);
      inFlight.current = false;

      const verificationId = extractVerificationId(res.data);
      if (res.ok && verificationId) {
        applyChallenge(res, value);
      } else {
        setState({
          ...previous,
          status: "sent",
          error: res.ok ? { kind: "delivery", message: "Couldn't resend the code." } : res.error,
        });
      }
    },
    [kind, state, applyChallenge]
  );

  const verify = useCallback(
    async (code) => {
      const activeId = state.verificationId || state.secretId;
      if (inFlight.current || !activeId) return;
      inFlight.current = true;
      setState((s) => ({ ...s, status: "verifying", error: null }));
      const res = await verifyCode(kind, activeId, code);
      inFlight.current = false;

      const isVerified =
        res.ok &&
        (res.data?.success === true ||
          res.data?.code === "OTP_VERIFIED" ||
          res.data?.code === "ALREADY_VERIFIED" ||
          res.data?.verified === true);

      if (isVerified) {
        const returnedId = extractVerificationId(res.data);
        setState((s) => {
          const finalId = returnedId || s.verificationId || s.secretId;
          return {
            ...s,
            status: "verified",
            verificationId: finalId,
            secretId: finalId,
            error: null,
            notice: res.data?.message || "",
          };
        });
      } else {
        const error = res.ok
          ? { kind: "invalid", message: res.data?.message || "Incorrect verification code." }
          : res.error;
        setState((s) => ({ ...s, status: "sent", error }));
      }
    },
    [kind, state.verificationId, state.secretId]
  );

  const resendSeconds = Math.max(0, Math.ceil((state.resendAt - now) / 1000));
  const expired = state.status === "sent" && state.expiresAt > 0 && now >= state.expiresAt;

  return {
    ...state,
    verified: state.status === "verified",
    busy: state.status === "sending" || state.status === "verifying",
    resendSeconds,
    expired,
    send,
    resend,
    verify,
    reset,
    adoptVerified,
  };
}
