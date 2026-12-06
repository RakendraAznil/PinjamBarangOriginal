import { useState, useEffect } from "react";

/**
 * Custom hook untuk menunda pembaruan nilai (debouncing) hingga pengguna berhenti mengetik
 * selama `delay` milidetik, sehingga mencegah pemfilteran & render ulang di setiap ketikan.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
