import { useState, type FormEvent } from 'react'
import {
  calculateEMI,
  type EMIOutput,
} from '../utils/emiCalculator'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export default function EmiCalculator() {
  const [loanAmount, setLoanAmount] = useState('')
  const [annualInterestRate, setAnnualInterestRate] = useState('')
  const [tenureYears, setTenureYears] = useState('')
  const [result, setResult] = useState<EMIOutput | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setResult(null)

    const amount = Number(loanAmount)
    const rate = Number(annualInterestRate)
    const years = Number(tenureYears)

    if (loanAmount.trim() === '' || !Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid loan amount greater than zero.')
      return
    }

    if (
      annualInterestRate.trim() === '' ||
      !Number.isFinite(rate) ||
      rate < 0
    ) {
      setError('Enter a valid annual interest rate of zero or more.')
      return
    }

    if (tenureYears.trim() === '' || !Number.isFinite(years) || years <= 0) {
      setError('Enter a valid loan tenure greater than zero.')
      return
    }

    if (!Number.isSafeInteger(years * 12)) {
      setError('Tenure must convert to a whole number of monthly payments.')
      return
    }

    try {
      setResult(
        calculateEMI({
          loanAmount: amount,
          annualInterestRate: rate,
          tenureYears: years,
        }),
      )
    } catch (calculationError) {
      setError(
        calculationError instanceof Error
          ? calculationError.message
          : 'Unable to calculate EMI. Check the values and try again.',
      )
    }
  }

  function handleReset() {
    setLoanAmount('')
    setAnnualInterestRate('')
    setTenureYears('')
    setResult(null)
    setError(null)
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center sm:mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">
            Credit Samadhaan
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Loan EMI Calculator
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-slate-600">
            Plan your monthly repayments. Enter your loan details to see your
            estimated EMI, interest, and total payment.
          </p>
        </header>

        <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-[1.05fr_0.95fr]">
          <section className="p-6 sm:p-9" aria-labelledby="loan-details-title">
            <div className="mb-7">
              <h2 id="loan-details-title" className="text-xl font-semibold text-slate-950">
                Loan details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                All fields are required to calculate your estimate.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">
                <div>
                  <label htmlFor="loan-amount" className="mb-2 block text-sm font-medium text-slate-700">
                    Loan amount <span className="text-slate-500">(₹)</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-500">₹</span>
                    <input
                      id="loan-amount"
                      name="loanAmount"
                      type="number"
                      inputMode="decimal"
                      required
                      min="0.01"
                      step="any"
                      value={loanAmount}
                      onChange={(event) => setLoanAmount(event.target.value)}
                      placeholder="e.g. 500000"
                      className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Enter the amount you plan to borrow.</p>
                </div>

                <div>
                  <label htmlFor="interest-rate" className="mb-2 block text-sm font-medium text-slate-700">
                    Annual interest rate <span className="text-slate-500">(%)</span>
                  </label>
                  <div className="relative">
                    <input
                      id="interest-rate"
                      name="annualInterestRate"
                      type="number"
                      inputMode="decimal"
                      required
                      min="0"
                      step="any"
                      value={annualInterestRate}
                      onChange={(event) => setAnnualInterestRate(event.target.value)}
                      placeholder="e.g. 10"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">%</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Use the yearly rate offered for your loan.</p>
                </div>

                <div>
                  <label htmlFor="tenure-years" className="mb-2 block text-sm font-medium text-slate-700">
                    Loan tenure <span className="text-slate-500">(years)</span>
                  </label>
                  <div className="relative">
                    <input
                      id="tenure-years"
                      name="tenureYears"
                      type="number"
                      inputMode="decimal"
                      required
                      min="0"
                      step="any"
                      value={tenureYears}
                      onChange={(event) => setTenureYears(event.target.value)}
                      placeholder="e.g. 5"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">Years</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Tenure must work out to a whole number of months.</p>
                </div>
              </div>

              {error && (
                <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {error}
                </p>
              )}

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Calculate EMI
                </button>
              </div>
            </form>
          </section>

          <section className="border-t border-slate-200 bg-slate-50/80 p-6 sm:p-9 md:border-l md:border-t-0" aria-labelledby="results-title" aria-live="polite">
            <div className="mb-7">
              <h2 id="results-title" className="text-xl font-semibold text-slate-950">Your estimate</h2>
              <p className="mt-1 text-sm text-slate-500">A clear view of your monthly repayment and loan cost.</p>
            </div>

            {result ? (
              <div>
                <div className="rounded-2xl bg-blue-700 p-6 text-white shadow-sm sm:p-7">
                  <p className="text-sm font-medium text-blue-100">Monthly EMI</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                    {currencyFormatter.format(result.monthlyEmi)}
                  </p>
                  <p className="mt-3 text-sm text-blue-100">
                    For {result.numberOfMonths} monthly payments
                  </p>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Total interest</p>
                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {currencyFormatter.format(result.totalInterest)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Total payment</p>
                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {currencyFormatter.format(result.totalPayment)}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-xs leading-5 text-slate-500">
                  This estimate uses a fixed reducing-balance interest rate. Your lender’s actual amount may vary.
                </p>
              </div>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-lg font-semibold text-blue-700" aria-hidden="true">
                  ₹
                </div>
                <h3 className="font-semibold text-slate-800">Your results will appear here</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                  Enter your loan details and select Calculate EMI to see your repayment estimate.
                </p>
              </div>
            )}
          </section>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          This calculator provides an estimate for planning purposes.
        </p>
      </div>
    </main>
  )
}
