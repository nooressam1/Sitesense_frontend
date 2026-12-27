"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AuditReport } from "@/lib/api/audit";

export type NotificationState = NotificationPermission | "unsupported";

const DEFAULT_TITLE = "SiteSense";

const emptySubscribe = () => () => { };

function getClientPermission(): NotificationState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

function getServerPermission(): NotificationState {
  return "unsupported";
}

function getDisplayHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return rawUrl;
  }
}

export function useAuditNotifications({
  report,
  isRunning,
}: {
  report: AuditReport | undefined;
  isRunning: boolean;
}) {
  const initialPermission = useSyncExternalStore(
    emptySubscribe,
    getClientPermission,
    getServerPermission,
  );
  const [overridePermission, setOverridePermission] =
    useState<NotificationPermission | null>(null);
  const lastNotifiedIdRef = useRef<string | null>(null);

  const permission: NotificationState = overridePermission ?? initialPermission;

  async function requestPermission() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setOverridePermission(result);
    } catch {
      // Ignore permission prompt errors on unsupported/restricted browsers.
    }
  }

  useEffect(() => {
    if (isRunning) {
      document.title = `Analyzing... — ${DEFAULT_TITLE}`;
    } else if (report?.status === "completed") {
      document.title = `✓ Audit Ready — ${DEFAULT_TITLE}`;
    } else if (report?.status === "failed") {
      document.title = `Audit Failed — ${DEFAULT_TITLE}`;
    } else if (report?.status === "cancelled") {
      document.title = `Audit Cancelled — ${DEFAULT_TITLE}`;
    } else {
      document.title = DEFAULT_TITLE;
    }

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [isRunning, report?.status]);

  useEffect(() => {
    if (!report) return;
    if (report.status !== "completed" && report.status !== "failed") return;
    if (lastNotifiedIdRef.current === report.id) return;
    if (permission !== "granted") return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    lastNotifiedIdRef.current = report.id;

    const host = getDisplayHost(report.rootUrl);
    const title =
      report.status === "completed"
        ? `Audit complete — ${DEFAULT_TITLE}`
        : `Audit failed — ${DEFAULT_TITLE}`;
    const body =
      report.status === "completed"
        ? report.scores
          ? `${host} scored ${report.scores.overallScore}/100.`
          : `Your audit for ${host} is ready.`
        : (report.error ?? `Could not complete the audit for ${host}.`);

    try {
      const notification = new Notification(title, {
        body,
        tag: `audit-${report.id}`,
      });
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch {
      // Ignore if the browser blocks constructing Notification directly.
    }
  }, [report, permission]);

  return { permission, requestPermission };
}
