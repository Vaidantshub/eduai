"use client"

import SunlitCuttingMat from "./sunlit-cutting-mat"

export default function SunlitCuttingMatDemo() {
  return (
    <div className="relative w-full">
      <SunlitCuttingMat>
        <div className="max-w-md space-y-4 rounded-xl bg-black/40 p-6 backdrop-blur-md border border-white/10 text-white shadow-2xl">
          <h2 className="text-2xl font-bold tracking-tight">StudyPath AI Workspace</h2>
          <p className="text-sm text-white/80">
            A self-healing cutting mat with raymarched sunlight and swaying leaf shadows.
          </p>
        </div>
      </SunlitCuttingMat>
    </div>
  )
}
