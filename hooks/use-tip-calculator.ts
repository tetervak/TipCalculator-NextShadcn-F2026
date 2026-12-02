import { useState } from "react"

type ServiceQuality = "excellent" | "good" | "okay"

interface TipCalculationValues {
  billAmount: number
  serviceQuality: ServiceQuality
  roundUp: boolean
}

export interface TipCalculationResult {
  tip: number
  total: number
}

const percentageByQuality: Record<ServiceQuality, number> = {
  excellent: 0.2,
  good: 0.15,
  okay: 0.1,
}

function roundToCents(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function useTipCalculator() {
  const [result, setResult] = useState<TipCalculationResult | null>(null)

  function calculate(values: TipCalculationValues) {
    const rawTip =
      values.billAmount * percentageByQuality[values.serviceQuality]
    const tip = values.roundUp ? Math.ceil(rawTip) : roundToCents(rawTip)

    setResult({ tip, total: roundToCents(values.billAmount + tip) })
  }

  function clearResult() {
    setResult(null)
  }

  return { calculate, clearResult, result }
}