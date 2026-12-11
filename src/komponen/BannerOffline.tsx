"use client";

import { WifiOff } from "lucide-react";
import { useSyncExternalStore } from "react";
import css from "./BannerOffline.module.css";

function langganan(ubah: () => void) {
  window.addEventListener("online", ubah);
  window.addEventListener("offline", ubah);
  return () => {
    window.removeEventListener("online", ubah);
    window.removeEventListener("offline", ubah);
  };
}

/** Banner saat perangkat tidak tersambung (PRD R10). Di server selalu dianggap online. */
export function BannerOffline() {
  const online = useSyncExternalStore(langganan, () => navigator.onLine, () => true);
  return (
    <div role="status">
      {!online && (
        <p className={css.banner} data-banner-offline>
          <WifiOff size={18} aria-hidden="true" />
          <span>
            Anda sedang offline. Yang tampil adalah data terakhir yang tersimpan di perangkat ini, berlabel
            &ldquo;Data lama&rdquo;.
          </span>
        </p>
      )}
    </div>
  );
}
