'use client';

export default function NoPluginSelectedBox() {
  return (
    <div className="mt-10 flex justify-center">
      <div className="bg-white border border-slate-300 rounded-xl p-6 shadow-sm w-full">

        <div className="flex flex-col items-center justify-center py-10">

          {/* Down arrow */}
          <div className="mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-slate-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 5v14m0 0l-6-6m6 6l6-6"
              />
            </svg>
          </div>

          <h3 className="text-slate-900 font-semibold mb-1">
            No plugin selected
          </h3>

          <p className="text-slate-600 text-sm text-center max-w-md">
            Please choose a tool from the dropdown above to configure the Sigrid URL
            and team members.
          </p>
        </div>
      </div>
    </div>
  );
}
