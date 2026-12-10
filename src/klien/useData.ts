"use client";

import { useCallback, useEffect, useState } from "react";
import { GalatApi } from "./api";

type Keadaan<T> =
  | { status: "memuat" }
  | { status: "berhasil"; hasil: T }
  | { status: "gagal"; galat: GalatApi | Error };

/** Memuat data sekali saat komponen tampil, dengan fungsi `ulangi` untuk tombol coba lagi. */
export function useData<T>(muat: () => Promise<T>, kunci: string) {
  const [keadaan, setKeadaan] = useState<Keadaan<T>>({ status: "memuat" });
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let batal = false;
    muat().then(
      (hasil) => !batal && setKeadaan({ status: "berhasil", hasil }),
      (galat: unknown) =>
        !batal && setKeadaan({ status: "gagal", galat: galat instanceof Error ? galat : new Error(String(galat)) }),
    );
    return () => {
      batal = true;
    };
    // `muat` sengaja tidak masuk dependensi; `kunci` yang menentukan kapan memuat ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, percobaan]);

  const ulangi = useCallback(() => {
    setKeadaan({ status: "memuat" });
    setPercobaan((n) => n + 1);
  }, []);

  return { ...keadaan, ulangi };
}
