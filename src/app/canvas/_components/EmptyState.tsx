"use client";

export default function EmptyState() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">🗺️</div>
        <h2 className="text-2xl font-bold text-gray-300 mb-2">Your canvas is empty</h2>
        <p className="text-gray-300 text-sm leading-relaxed">
          Choose a template from the sidebar to get started instantly,
          <br />
          or click{" "}
          <span className="font-semibold text-indigo-400">+ Add Widget</span> to build your own.
        </p>
      </div>
    </div>
  );
}
