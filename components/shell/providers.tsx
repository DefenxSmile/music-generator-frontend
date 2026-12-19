"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { LayoutGroup, MotionConfig } from "motion/react";
import { useState, type ReactNode } from "react";
import { AuthDialogProvider } from "@/components/auth/auth-dialog";
import { LandingHandoff } from "@/components/shell/landing-handoff";
import { SessionLifecycle } from "@/components/shell/session-lifecycle";
import { QualificationDialog } from "@/components/auth/qualification-dialog";
import { SupportLauncherProvider } from "@/components/support/support-launcher-context";
import { PaletteSync } from "@/components/shell/palette-sync";
import { YougileLeadSync } from "@/components/shell/yougile-lead-sync";
import { SupportWidgetApp } from "@/components/support/support-widget-app";
import { makeQueryClient } from "@/requests/query-client";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <QueryClientProvider client={client}>
          <PaletteSync />
          <YougileLeadSync />
          <SessionLifecycle />
          <SupportLauncherProvider>
            <AuthDialogProvider>
              <LandingHandoff />
              {children}
              <QualificationDialog />
              <SupportWidgetApp />
            </AuthDialogProvider>
          </SupportLauncherProvider>
        </QueryClientProvider>
      </LayoutGroup>
    </MotionConfig>
  );
}
