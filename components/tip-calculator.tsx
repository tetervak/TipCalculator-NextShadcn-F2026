"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card } from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { FieldDescription } from "@/components/ui/field"
import { CalculationResultDisplay } from "@/components/calculation-result"
import { useTipCalculator } from "@/hooks/use-tip-calculator"

const serviceQualitySchema = z.enum(["excellent", "good", "okay"], {
  error: "Choose a service quality.",
})

const tipFormSchema = z.object({
  billAmount: z
    .number({ error: "Enter a valid bill amount." })
    .positive("Bill amount must be greater than zero."),
  serviceQuality: serviceQualitySchema,
  roundUp: z.boolean(),
})

type ServiceQuality = z.infer<typeof serviceQualitySchema>
type TipFormValues = z.input<typeof tipFormSchema>

const serviceOptions: {
  value: ServiceQuality
  label: string
  percentage: number
}[] = [
  { value: "excellent", label: "Excellent", percentage: 20 },
  { value: "good", label: "Good", percentage: 15 },
  { value: "okay", label: "Okay", percentage: 10 },
]

export function TipCalculator() {
  const { calculate, clearResult, result } = useTipCalculator()
  const {
    control,
    handleSubmit,
    reset,
  } = useForm<TipFormValues>({
    resolver: zodResolver(tipFormSchema),
    defaultValues: {
      billAmount: undefined,
      serviceQuality: undefined,
      roundUp: false,
    },
  })

  function resetCalculator() {
    reset()
    clearResult()
  }

  return (
    <Card className="mx-auto w-full max-w-2xl gap-0 rounded-3xl border bg-card p-6 shadow-xl shadow-foreground/5 sm:p-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          A little extra appreciation
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Tip calculator
        </h1>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Enter your bill, choose how the service felt, and we&apos;ll take care
          of the math.
        </p>
      </header>

      <form
        className="mt-8 space-y-7"
        noValidate
        onSubmit={handleSubmit(calculate, clearResult)}
      >
        <Controller
          control={control}
          name="billAmount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="bill-amount">Bill amount</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
                  $
                </span>
                <Input
                  aria-describedby={
                    fieldState.error ? "bill-amount-error" : undefined
                  }
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                  className="pl-8"
                  id="bill-amount"
                  min="0.01"
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    field.onChange(
                      value === ""
                        ? undefined
                        : event.currentTarget.valueAsNumber
                    )
                  }}
                  placeholder="0.00"
                  ref={field.ref}
                  step="0.01"
                  type="number"
                  value={field.value ?? ""}
                />
              </div>
              <FieldError errors={[fieldState.error]} id="bill-amount-error" />
            </Field>
          )}
        />

        <FieldSet className="gap-3">
          <FieldLegend className="mb-2" id="service-quality-label">
            How was the service?
          </FieldLegend>
          <Controller
            control={control}
            name="serviceQuality"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-3">
                <RadioGroup
                  aria-describedby={
                    fieldState.error ? "service-quality-error" : undefined
                  }
                  aria-invalid={fieldState.invalid}
                  aria-labelledby="service-quality-label"
                  aria-required="true"
                  className="grid gap-3 sm:grid-cols-3"
                  name={field.name}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  value={field.value ?? ""}
                >
                  {serviceOptions.map((option) => (
                    <FieldLabel
                      className="flex w-full items-center"
                      htmlFor={`service-${option.value}`}
                      key={option.value}
                    >
                      <Field orientation="horizontal">
                        <RadioGroupItem
                          aria-label={`${option.label} ${option.percentage}%`}
                          id={`service-${option.value}`}
                          value={option.value}
                        />
                        <FieldContent>
                          <FieldTitle>{option.label}</FieldTitle>
                          <FieldDescription>
                            Tip: {option.percentage}%
                          </FieldDescription>
                        </FieldContent>
                      </Field>
                    </FieldLabel>
                  ))}
                </RadioGroup>
                <FieldError
                  errors={[fieldState.error]}
                  id="service-quality-error"
                />
              </Field>
            )}
          />
        </FieldSet>

        <Controller
          control={control}
          name="roundUp"
          render={({ field }) => (
            <FieldLabel>
              <Field orientation="horizontal">
                <Checkbox
                  aria-label="Round up tip"
                  checked={field.value}
                  id="round-up"
                  onBlur={field.onBlur}
                  onCheckedChange={field.onChange}
                />
                <FieldContent>
                  <FieldTitle>Round up tip</FieldTitle>
                  <FieldDescription>
                    Round the tip up to the next whole dollar.
                  </FieldDescription>
                </FieldContent>
              </Field>
            </FieldLabel>
          )}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            className="sm:min-w-28"
            onClick={resetCalculator}
            type="button"
            variant="outline"
          >
            Reset
          </Button>
          <Button className="sm:min-w-36" type="submit">
            Calculate
          </Button>
        </div>
      </form>

      {result && <CalculationResultDisplay result={result} />}
    </Card>
  )
}