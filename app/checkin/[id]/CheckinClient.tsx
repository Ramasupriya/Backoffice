"use client";

import LayoutShell from "@/components/ui/LayoutShell";
import StatusTimeline from "@/components/ui/StatusTimeline";
import ApprovalForm from "@/components/ui/ApprovalForm";
import LockPopup from "./LockPopup";
import useRecordLock from "@/components/hooks/useRecordLock";

export default function CheckinClient({ id }: { id: string }) {
    const userId = "admin123";
    const { isLocked, lockInfo } = useRecordLock(id, userId);

    return (
        <LayoutShell>
            {isLocked && <LockPopup lockInfo={lockInfo} />}

            <h1 className="text-2xl font-semibold mb-6">Check-In: {id}</h1>

            <div className="grid grid-cols-2 gap-6">
                <StatusTimeline />
                <ApprovalForm />
            </div>
        </LayoutShell>
    );
}
