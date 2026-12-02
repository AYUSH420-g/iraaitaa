"use client";

import { useSyncExternalStore } from "react";
import { siteConfig } from "@/config/site";

const emptySubscribe = () => () => {};

export default function CurrentYear() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => siteConfig.brand.copyrightStartYear
  );

  return <>{year}</>;
}
