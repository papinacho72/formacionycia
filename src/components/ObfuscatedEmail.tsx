"use client";

import { useSyncExternalStore } from "react";

import { buildEmail, buildMailtoHref, obfuscatedLabel } from "@/lib/email";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface ObfuscatedEmailProps {
  subject?: string;
  className?: string;
}

/**
 * The address is assembled client-side after hydration. Server HTML only
 * contains a human-readable placeholder, so scrapers never see a valid email.
 */
export function ObfuscatedEmail({ subject, className }: ObfuscatedEmailProps) {
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);

  if (!mounted) {
    return (
      <span className={className} data-obfuscated="true">
        {obfuscatedLabel()}
      </span>
    );
  }

  return (
    <a href={buildMailtoHref(subject)} className={className}>
      {buildEmail()}
    </a>
  );
}
