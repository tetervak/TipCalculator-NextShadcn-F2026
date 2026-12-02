import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { useTipCalculator } from "@/hooks/use-tip-calculator"

describe("useTipCalculator", () => {
  it.each([
    ["excellent", 20],
    ["good", 15],
    ["okay", 10],
  ] as const)("calculates a %s service tip", (serviceQuality, tip) => {
    const { result } = renderHook(() => useTipCalculator())

    act(() => {
      result.current.calculate({
        billAmount: 100,
        serviceQuality,
        roundUp: false,
      })
    })

    expect(result.current.result).toEqual({ tip, total: 100 + tip })
  })

  it("rounds the tip and total to cents", () => {
    const { result } = renderHook(() => useTipCalculator())

    act(() => {
      result.current.calculate({
        billAmount: 10.01,
        serviceQuality: "good",
        roundUp: false,
      })
    })

    expect(result.current.result).toEqual({ tip: 1.5, total: 11.51 })
  })

  it("rounds the tip up to the next whole dollar when requested", () => {
    const { result } = renderHook(() => useTipCalculator())

    act(() => {
      result.current.calculate({
        billAmount: 17,
        serviceQuality: "excellent",
        roundUp: true,
      })
    })

    expect(result.current.result).toEqual({ tip: 4, total: 21 })
  })

  it("updates a result and clears it when requested", () => {
    const { result } = renderHook(() => useTipCalculator())

    act(() => {
      result.current.calculate({
        billAmount: 100,
        serviceQuality: "good",
        roundUp: false,
      })
    })
    expect(result.current.result).toEqual({ tip: 15, total: 115 })

    act(() => {
      result.current.calculate({
        billAmount: 200,
        serviceQuality: "good",
        roundUp: false,
      })
    })
    expect(result.current.result).toEqual({ tip: 30, total: 230 })

    act(() => {
      result.current.clearResult()
    })
    expect(result.current.result).toBeNull()
  })
})