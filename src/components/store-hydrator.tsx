"use client";

import { useEffect } from "react";
import { useDocumentStore } from "@/lib/store";

export default function StoreHydrator() {
  useEffect(() => {
    void useDocumentStore.persist.rehydrate();
  }, []);
  return null;
}
