"use client";

import { useEffect } from "react";
import { useMe } from "@/hooks/use-me";
import { rememberLead } from "@/utils/lead";

/** After Java session is live, the deal leaves «Идея» for «Регистрация». */
export function YougileLeadSync() {
  const me = useMe();

  useEffect(() => {
    if (!me.data?.id) return;
    rememberLead("signup", { javaUserId: me.data.id, email: me.data.email });
  }, [me.data?.id, me.data?.email]);

  return null;
}
