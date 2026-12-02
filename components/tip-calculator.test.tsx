import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { currencyFormatter, TipCalculator } from "@/components/tip-calculator"

describe("TipCalculator", () => {
  it("uses Canadian English and Canadian dollars for currency formatting", () => {
    expect(currencyFormatter.resolvedOptions()).toMatchObject({
      locale: "en-CA",
      currency: "CAD",
    })
  })
  it("requires a positive bill amount and a service selection", async () => {
    const user = userEvent.setup()

    render(<TipCalculator />)

    await user.click(screen.getByRole("button", { name: "Calculate" }))

    const billInput = screen.getByLabelText("Bill amount")
    const serviceGroup = screen.getByRole("radiogroup")

    expect(screen.getByText("Enter a valid bill amount.")).toBeInTheDocument()
    expect(screen.getByText("Choose a service quality.")).toBeInTheDocument()
    expect(billInput).toHaveAttribute("aria-invalid", "true")
    expect(billInput).toHaveAttribute("aria-describedby", "bill-amount-error")
    expect(serviceGroup).toHaveAttribute("aria-invalid", "true")
    expect(serviceGroup).toHaveAttribute(
      "aria-describedby",
      "service-quality-error"
    )
    expect(screen.getAllByRole("alert")).toHaveLength(2)
    expect(screen.queryByText("Your total")).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Reset" }))

    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(billInput).toHaveValue(null)

    await user.type(billInput, "0")
    await user.click(screen.getByRole("radio", { name: "Good 15%" }))
    await user.click(screen.getByRole("button", { name: "Calculate" }))

    expect(
      await screen.findByText("Bill amount must be greater than zero.")
    ).toBeInTheDocument()
  })

  it.each([
    ["Excellent 20%", "20.00", "120.00"],
    ["Good 15%", "15.00", "115.00"],
    ["Okay 10%", "10.00", "110.00"],
  ])("calculates the %s tip", async (service, tip, total) => {
    const user = userEvent.setup()

    render(<TipCalculator />)

    await user.type(screen.getByLabelText("Bill amount"), "100")
    await user.click(screen.getByRole("radio", { name: service }))
    await user.click(screen.getByRole("button", { name: "Calculate" }))

    expect(await screen.findByText(`$${total}`)).toBeInTheDocument()
    expect(screen.getByText(`$${tip}`)).toBeInTheDocument()
  })

  it("rounds the calculated tip up to a whole dollar", async () => {
    const user = userEvent.setup()

    render(<TipCalculator />)

    await user.type(screen.getByLabelText("Bill amount"), "17")
    await user.click(screen.getByRole("radio", { name: "Excellent 20%" }))
    await user.click(screen.getByRole("checkbox", { name: "Round up tip" }))
    await user.click(screen.getByRole("button", { name: "Calculate" }))

    expect(await screen.findByText("$21.00")).toBeInTheDocument()
    expect(screen.getByText("$4.00")).toBeInTheDocument()
  })

  it("formats large totals with grouped thousands", async () => {
    const user = userEvent.setup()

    render(<TipCalculator />)

    await user.type(screen.getByLabelText("Bill amount"), "1000")
    await user.click(screen.getByRole("radio", { name: "Good 15%" }))
    await user.click(screen.getByRole("button", { name: "Calculate" }))

    expect(await screen.findByText("$1,150.00")).toBeInTheDocument()
  })

  it("updates a calculation and resets the complete form state", async () => {
    const user = userEvent.setup()

    render(<TipCalculator />)

    const billInput = screen.getByLabelText("Bill amount")
    await user.type(billInput, "100")
    await user.click(screen.getByRole("radio", { name: "Good 15%" }))
    await user.click(screen.getByRole("button", { name: "Calculate" }))
    expect(await screen.findByText("$115.00")).toBeInTheDocument()

    await user.clear(billInput)
    await user.type(billInput, "200")
    await user.click(screen.getByRole("button", { name: "Calculate" }))
    expect(await screen.findByText("$230.00")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Reset" }))

    await waitFor(() => {
      expect(billInput).toHaveValue(null)
      expect(
        screen.getByRole("radio", { name: "Good 15%" })
      ).toHaveAttribute("aria-checked", "false")
      expect(
        screen.getByRole("checkbox", { name: "Round up tip" })
      ).toHaveAttribute("aria-checked", "false")
      expect(screen.queryByText("Your total")).not.toBeInTheDocument()
      expect(
        screen.queryByText("Enter a valid bill amount.")
      ).not.toBeInTheDocument()
    })
  })
})