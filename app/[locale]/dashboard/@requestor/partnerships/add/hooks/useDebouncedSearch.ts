"use client";

import { useEffect, useState, useTransition } from "react";
import { useDebounce } from "@uidotdev/usehooks";

import { searchPartnerByName } from "../service";
import type { Partner } from "@/prisma/generated/client";

/**
 * Debounced partner search hook to prevent chatty requests while typing.
 */
export function useDebouncedSearch(input: string, wait = 500) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<Partner[]>([]);

  const debounced = useDebounce(input, wait);

  useEffect(() => {
    startTransition(async () => {
      const response = await searchPartnerByName(debounced);
      setResult(response.partners);
    });
  }, [debounced]);

  return [result, isPending] as const;
}
