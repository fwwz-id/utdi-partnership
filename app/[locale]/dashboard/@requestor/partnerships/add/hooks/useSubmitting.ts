"use client";

import { useEffect, useTransition } from "react";
import { useAtom } from "jotai";

import { submitting } from "../atoms";

/**
 * Bridges react-transition pending state to the jotai submitting atom.
 */
export function useSubmitting() {
  const [isPending, startTransition] = useTransition();
  const [, setIsLoading] = useAtom(submitting);

  useEffect(() => {
    setIsLoading(isPending);
  }, [isPending, setIsLoading]);

  return startTransition;
}
