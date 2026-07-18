"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const onLogout = async () => {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push(ROUTES.home);
      router.refresh();
    }
  };

  return (
    <Button variant="outline" inverse disabled={busy} onClick={onLogout}>
      {busy ? "Signing Out…" : "Sign Out"}
    </Button>
  );
}
