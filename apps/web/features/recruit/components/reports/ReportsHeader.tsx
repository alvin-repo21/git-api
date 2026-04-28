export default function ReportsHeader() {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-[22px] font-bold text-gray-900">Reports</h1>
        <p className="text-[14px] text-gray-500 mt-0.5 font-medium">
          Recruitment analytics — Last 30 days
        </p>
      </div>
      <span className="text-[13px] font-semibold text-gray-600 bg-gray-100 rounded-full px-4 py-1.5">
        Last 30 days
      </span>
    </div>
  );
}
