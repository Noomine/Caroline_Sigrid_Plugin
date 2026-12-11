'use client';

export default function IntegrationSourceBox({ selectedPluginId, setSelectedPluginId }) {
  return (
    <div className="bg-white border border-slate-300 rounded-xl p-6 shadow-sm">

      <div className="flex items-start justify-between">

        {/* LEFT SIDE */}
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold">
            1
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Choose Integration Source
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select an educational external tool to run observations for a team.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-slate-700 mb-1">
            Source
          </label>

          <select
            value={selectedPluginId ?? ""}
            onChange={(e) => setSelectedPluginId(e.target.value || null)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white shadow-sm w-64"
          >
            <option value="">-- Select a Plugin to Start --</option>
            <option value="sigrid">Sigrid Software Quality (Active)</option>
            <option value="openproject" >OpenProject (Sprint 3)</option>
          </select>
        </div>
      </div>
    </div>
  );
}