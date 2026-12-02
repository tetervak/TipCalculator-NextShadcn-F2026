import type { TipCalculationResult } from "@/hooks/use-tip-calculator"

export const currencyFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
})

function formatCurrency(value: number) {
  return currencyFormatter.format(value)
}

type CalculationResultDisplayProps = {
  result: TipCalculationResult
}

export function CalculationResultDisplay({
  result,
}: CalculationResultDisplayProps) {
  return (
    <section
      aria-live="polite"
      aria-labelledby="calculation-results"
      className="mt-8 rounded-2xl bg-primary p-6 text-primary-foreground sm:p-7"
    >
      <h2
        className="text-sm font-medium text-primary-foreground/75"
        id="calculation-results"
      >
        Your total
      </h2>
      <p className="mt-1 text-4xl font-semibold tracking-tight">
        {formatCurrency(result.total)}
      </p>
      <div className="mt-6 flex items-center justify-between border-t border-primary-foreground/20 pt-4 text-sm">
        <span className="text-primary-foreground/75">Tip amount</span>
        <span className="font-semibold">{formatCurrency(result.tip)}</span>
      </div>
    </section>
  )
}