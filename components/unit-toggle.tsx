"use client"

import { Button } from "@/components/ui/button"

interface UnitToggleProps {
  unit: "C" | "F"
  onUnitChange: (unit: "C" | "F") => void
}

export function UnitToggle({ unit, onUnitChange }: UnitToggleProps) {
  return (
    <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
      <Button
        variant={unit === "C" ? "default" : "ghost"}
        size="sm"
        onClick={() => onUnitChange("C")}
        className="h-8 px-3 text-sm"
      >
        °C
      </Button>
      <Button
        variant={unit === "F" ? "default" : "ghost"}
        size="sm"
        onClick={() => onUnitChange("F")}
        className="h-8 px-3 text-sm"
      >
        °F
      </Button>
    </div>
  )
}
