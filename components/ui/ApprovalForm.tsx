"use client";

import { useState } from "react";

export default function ApprovalForm() {
  const [wms, setWms] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  return (
    <div className="border rounded-xl bg-white p-6 shadow-sm">
      <h2 className="font-semibold text-lg mb-4">Backoffice Approval</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 font-medium">WMS ID</label>
          <input
            type="text"
            className="border p-2 w-full rounded-md"
            value={wms}
            onChange={(e) => setWms(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium">Appointment Date</label>
          <input type="date" className="border p-2 w-full rounded-md" onChange={(e) => setDate(e.target.value)} />
        </div>

        <div>
          <label className="block text-gray-700 font-medium">Appointment Time</label>
          <input type="time" className="border p-2 w-full rounded-md" onChange={(e) => setTime(e.target.value)} />
        </div>

        <button className="bg-blue-600 text-white px-4 py-2 rounded-md">Save</button>
      </div>
    </div>
  );
}
