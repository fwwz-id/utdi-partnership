"use client";

import { useEffect, useState, useTransition } from "react";
import { useAtom } from "jotai";
import { useDebounce } from "@uidotdev/usehooks";
import { searchPartnerByName } from "./service";
import { Partner } from "@/prisma/generated/client";
import { submitting } from "./atoms";

/**
 *
 * @param input
 * @param wait in ms
 */
export function useDebouncedSearch(input: string, wait = 500) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<Partner[]>([]);

  const debounced = useDebounce(input, wait);

  useEffect(() => {
    startTransition(async () => {
      const result = await searchPartnerByName(debounced);
      setResult(result.partners);
    });
  }, [debounced]);

  return [result, isPending] as const;
}

export function useJotaiSubmitting() {
  const [isPending, startTransition] = useTransition();
  const [, setIsLoading] = useAtom(submitting);

  useEffect(() => {
    setIsLoading(isPending);
  }, [isPending, setIsLoading]);

  return startTransition;
}
