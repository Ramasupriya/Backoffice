export default function StatusTimeline() {
  const items = [
    { label: "Truck Arrived", time: "11/06/2025 07:51 PM" },
    { label: "Check-In Requested", time: "07:51 PM" },
    { label: "Check-In Approved", time: "07:52 PM" },
    { label: "Waiting", time: "07:52 PM" },
    { label: "Docking", time: "08:00 PM" },
  ];

  return (
    <div className="border rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-lg mb-4">Status Tracking</h2>

      <div className="relative border-l-2 border-gray-300 pl-6">
        {items.map((item, index) => (
          <div key={index} className="mb-6">
            <div className="absolute left-[-10px] w-4 h-4 bg-blue-600 rounded-full"></div>
            <p className="font-medium">{item.label}</p>
            <p className="text-sm text-gray-600">{item.time}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
