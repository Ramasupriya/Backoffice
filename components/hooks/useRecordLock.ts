import { useEffect, useState } from "react";

export type LockInfo = {
  recordId: string;
  lockedBy: string;
  lockedAt: number;
};

export default function useRecordLock(recordId: string, userId: string) {
  const [lockInfo, setLockInfo] = useState<LockInfo | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const STORAGE_KEY = `record-lock-${recordId}`;

  // Try to acquire lock
  const acquireLock = () => {
    const existing = localStorage.getItem(STORAGE_KEY);

    if (existing) {
      const parsed: LockInfo = JSON.parse(existing);

      // Someone else locked it
      if (parsed.lockedBy !== userId) {
        setLockInfo(parsed);
        setIsLocked(true);
        return false;
      }
    }

    // Create new lock
    const newLock: LockInfo = {
      recordId,
      lockedBy: userId,
      lockedAt: Date.now(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newLock));

    setLockInfo(newLock);
    setIsLocked(false);
    return true;
  };

  // Release lock
  const releaseLock = () => {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (!existing) return;

    const parsed: LockInfo = JSON.parse(existing);

    if (parsed.lockedBy === userId) {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  useEffect(() => {
    const canLock = acquireLock();

    // Listen to storage changes from other tabs
    const handleStorage = () => {
      const updated = localStorage.getItem(STORAGE_KEY);
      if (updated) {
        const parsed: LockInfo = JSON.parse(updated);

        if (parsed.lockedBy !== userId) {
          setLockInfo(parsed);
          setIsLocked(true); // ⚠️ Someone else took the lock
        }
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      releaseLock();
      window.removeEventListener("storage", handleStorage);
    };
  }, [recordId, userId]);

  return { lockInfo, isLocked };
}
