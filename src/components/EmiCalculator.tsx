import { useState, type CSSProperties, type FormEvent } from 'react'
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

function sliderProgress(value: number, min: number, max: number) {
  return `${max === min ? 0 : ((value - min) / (max - min)) * 100}%`
}

export default function EmiCalculator() {
  const [loanAmount, setLoanAmount] = useState('')
  const [annualInterestRate, setAnnualInterestRate] = useState('')
  const [tenureValue, setTenureValue] = useState('')
  const [tenureUnit, setTenureUnit] = useState<'years' | 'months'>('years')
  const [result, setResult] = useState<EMIOutput | null>(null)
  const [error, setError] = useState<string | null>(null)
  const parsedAmount = Number(loanAmount)
  const parsedRate = Number(annualInterestRate)
  const parsedTenure = Number(tenureValue)
  const numericAmount = Number.isFinite(parsedAmount) ? Math.max(0, parsedAmount) : 0
  const numericRate = Number.isFinite(parsedRate) ? Math.max(0, parsedRate) : 0
  const numericTenure = Number.isFinite(parsedTenure) ? Math.max(1, parsedTenure) : 1
  const amountSliderMax = Math.max(10_000_000, numericAmount)
  const rateSliderMax = Math.max(30, numericRate)
  const tenureSliderDefaultMax = tenureUnit === 'years' ? 30 : 360
  const tenureSliderMax = Math.max(tenureSliderDefaultMax, numericTenure)
  const canReset = Boolean(loanAmount || annualInterestRate || tenureValue || result || error)
  const principalShare = result
    ? Math.min(100, Math.max(0, (Number(loanAmount) / result.totalPayment) * 100))
    : 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setResult(null)

    const amount = Number(loanAmount)
    const rate = Number(annualInterestRate)
    const tenure = Number(tenureValue)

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

    if (tenureValue.trim() === '' || !Number.isFinite(tenure) || tenure <= 0) {
      setError('Enter a valid loan tenure greater than zero.')
      return
    }

    if (!Number.isSafeInteger(tenure)) {
      setError(`Loan tenure must be a whole number of ${tenureUnit}.`)
      return
    }

    const numberOfMonths = tenureUnit === 'years' ? tenure * 12 : tenure
    if (!Number.isSafeInteger(numberOfMonths) || numberOfMonths <= 0) {
      setError('Tenure must convert to a whole number of monthly payments.')
      return
    }

    const years = numberOfMonths / 12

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

  function handleExample() {
    const example = {
      loanAmount: 500_000,
      annualInterestRate: 10,
      tenureYears: 5,
    }

    setLoanAmount(String(example.loanAmount))
    setAnnualInterestRate(String(example.annualInterestRate))
    setTenureValue(String(example.tenureYears))
    setTenureUnit('years')
    setError(null)

    try {
      setResult(calculateEMI(example))
    } catch (calculationError) {
      setResult(null)
      setError(
        calculationError instanceof Error
          ? calculationError.message
          : 'Unable to calculate the example. Please try again.',
      )
    }
  }

  function handleTenureUnitChange(nextUnit: 'years' | 'months') {
    if (nextUnit === tenureUnit) return

    const currentValue = Number(tenureValue)
    const convertedValue =
      nextUnit === 'months' ? currentValue * 12 : currentValue / 12
    const canConvertExactly =
      tenureValue.trim() === '' ||
      (Number.isFinite(currentValue) &&
        Number.isSafeInteger(convertedValue) &&
        (nextUnit === 'months' || Number.isSafeInteger(currentValue)))

    setTenureUnit(nextUnit)
    setResult(null)
    if (canConvertExactly) {
      setTenureValue(tenureValue.trim() === '' ? '' : String(convertedValue))
      setError(null)
    } else {
      setTenureValue('')
      setError(
        `This value does not convert to a whole number of ${nextUnit}. Enter a new tenure in ${nextUnit}.`,
      )
    }
  }

  function handleReset() {
    setLoanAmount('')
    setAnnualInterestRate('')
    setTenureValue('')
    setTenureUnit('years')
    setResult(null)
    setError(null)
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-10 font-sans text-slate-900 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-10 flex items-center justify-between border-b border-slate-200/80 pb-5 sm:mb-12" aria-label="Main navigation">
          <a href="#top" className="group inline-flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-100" aria-label="Credit Samadhaan home">
            <svg className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:-rotate-3" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <rect width="40" height="40" rx="12" fill="#102B4B" />
              <path d="M10 26.5h20M12.5 22V17m7.5 5v-9m7.5 9v-7" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
              <path d="m11 14.5 8-4 7.5 2 3-2" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="29.5" cy="10.5" r="1.5" fill="#60A5FA" />
            </svg>
            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-slate-950 sm:text-base">Credit Samadhaan</span>
              <span className="mt-1 hidden text-[11px] font-medium text-slate-500 sm:block">Finance, made clear</span>
            </span>
          </a>
          <a href="#calculator" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-white hover:text-blue-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-100">
            <svg className="h-4 w-4 text-blue-700" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="3.25" y="2.75" width="13.5" height="14.5" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
              <path d="M6 6h8M6 9.5h2M12 9.5h2M6 13h2M12 13h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>EMI Calculator</span>
          </a>
        </nav>

        <header id="top" className="mb-8 border-b border-slate-200/80 pb-7 sm:mb-10 sm:pb-8">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-800 shadow-sm">
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 5.25h6M5 8h1.5M9.5 8H11M5 10.75h1.5M9.5 10.75H11" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
            Loan Planning
          </p>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.5rem]">
            <span className="block">Plan your loan</span>
            <span className="mt-1 block text-blue-700">with clarity.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-slate-600">
            Use the Loan EMI Calculator to estimate your monthly repayment,
            interest cost, and total payment before you borrow.
          </p>
        </header>

        <div id="calculator" className="grid scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_-28px_rgba(15,23,42,0.28)] md:grid-cols-2">
          <section className="p-5 sm:p-8 lg:p-10" aria-labelledby="loan-details-title">
            <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
              <h2 id="loan-details-title" className="text-xl font-semibold tracking-tight text-slate-950">
                Loan details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the details of the loan you’re considering.
              </p>
              </div>
              <button
                type="button"
                onClick={handleExample}
                className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-sm font-semibold text-blue-800 transition duration-200 hover:border-blue-300 hover:bg-blue-100 active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-blue-100 sm:self-auto"
              >
                <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h11M10 5l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Try an example
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-5">
                <div>
                  <label htmlFor="loan-amount" className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                    <svg className="h-4 w-4 text-blue-700" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <rect x="2.5" y="5" width="15" height="11.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M2.75 8h14.5M6 12.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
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
                      onChange={(event) => {
                        setLoanAmount(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      placeholder="e.g. 500000"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none transition duration-200 ease-out placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Enter the amount you plan to borrow.</p>
                  <div className="mt-3">
                    <label className="sr-only" htmlFor="loan-amount-range">Adjust loan amount</label>
                    <input
                      id="loan-amount-range"
                      type="range"
                      min="0"
                      max={amountSliderMax}
                      step="any"
                      value={Math.min(numericAmount, amountSliderMax)}
                      aria-valuetext={currencyFormatter.format(numericAmount)}
                      style={{ '--range-progress': sliderProgress(numericAmount, 0, amountSliderMax) } as CSSProperties}
                      onChange={(event) => {
                        setLoanAmount(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      className="emi-range w-full"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-400" aria-hidden="true">
                      <span>₹0</span>
                      <span>{currencyFormatter.format(amountSliderMax).replace('.00', '')}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="interest-rate" className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                    <svg className="h-4 w-4 text-blue-700" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M7 4.5 5 15.5M14.5 5.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM6 10.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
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
                      onChange={(event) => {
                        setAnnualInterestRate(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      placeholder="e.g. 10"
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-slate-900 outline-none transition duration-200 ease-out placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">%</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">Use the yearly rate offered for your loan.</p>
                  <div className="mt-3">
                    <label className="sr-only" htmlFor="interest-rate-range">Adjust annual interest rate</label>
                    <input
                      id="interest-rate-range"
                      type="range"
                      min="0"
                      max={rateSliderMax}
                      step="any"
                      value={Math.min(numericRate, rateSliderMax)}
                      aria-valuetext={`${numericRate}%`}
                      style={{ '--range-progress': sliderProgress(numericRate, 0, rateSliderMax) } as CSSProperties}
                      onChange={(event) => {
                        setAnnualInterestRate(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      className="emi-range w-full"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-400" aria-hidden="true">
                      <span>0%</span>
                      <span>{rateSliderMax}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="tenure-value" className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <svg className="h-4 w-4 text-blue-700" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <rect x="3" y="4.5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M6.5 3v3M13.5 3v3M3.5 8h13M6.5 11h2M11.5 11h2M6.5 14h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    Loan tenure
                    </label>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Loan tenure unit">
                      <button
                        type="button"
                        aria-pressed={tenureUnit === 'years'}
                        onClick={() => handleTenureUnitChange('years')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${tenureUnit === 'years' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Years
                      </button>
                      <button
                        type="button"
                        aria-pressed={tenureUnit === 'months'}
                        onClick={() => handleTenureUnitChange('months')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${tenureUnit === 'months' ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        Months
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      id="tenure-value"
                      name={tenureUnit === 'years' ? 'tenureYears' : 'tenureMonths'}
                      type="number"
                      inputMode="numeric"
                      required
                      min="1"
                      step="1"
                      value={tenureValue}
                      onChange={(event) => {
                        setTenureValue(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      placeholder={tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-16 text-slate-900 outline-none transition duration-200 ease-out placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">
                      {tenureUnit === 'years' ? 'Years' : 'Months'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Enter a whole number of {tenureUnit}. Switch to months for shorter tenures.
                  </p>
                  <div className="mt-3">
                    <label className="sr-only" htmlFor="tenure-range">Adjust loan tenure in {tenureUnit}</label>
                    <input
                      id="tenure-range"
                      type="range"
                      min="1"
                      max={tenureSliderMax}
                      step="1"
                      value={Math.min(tenureSliderMax, Math.max(1, numericTenure))}
                      aria-valuetext={`${numericTenure} ${tenureUnit}`}
                      style={{ '--range-progress': sliderProgress(numericTenure, 1, tenureSliderMax) } as CSSProperties}
                      onChange={(event) => {
                        setTenureValue(event.target.value)
                        setResult(null)
                        setError(null)
                      }}
                      className="emi-range w-full"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-400" aria-hidden="true">
                      <span>1 {tenureUnit === 'years' ? 'year' : 'month'}</span>
                      <span>{tenureSliderMax} {tenureUnit}</span>
                    </div>
                  </div>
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
                  disabled={!canReset}
                  className="group min-h-12 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition duration-200 ease-out hover:bg-slate-50 active:scale-[0.99] active:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white"
                >
                  <svg className="mr-2 inline-block h-4 w-4 align-[-3px] transition-transform duration-200 group-hover:-rotate-45" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4.5 7.5A6 6 0 1 1 4 11M4.5 4.5v3h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Reset
                </button>
                <button
                  type="submit"
                  className="min-h-12 flex-1 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 ease-out hover:-translate-y-px hover:bg-blue-800 active:translate-y-0 active:scale-[0.99] active:bg-blue-900 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  <svg className="mr-2 inline-block h-4 w-4 align-[-3px]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <rect x="3.25" y="2.75" width="13.5" height="14.5" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M6 6h8M6 9.5h2M12 9.5h2M6 13h2M12 13h2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  Calculate EMI
                </button>
              </div>
            </form>
          </section>

          <section className="border-t border-slate-200 bg-[#0b1f3a] p-5 text-white sm:p-8 lg:p-10 md:border-l md:border-t-0" aria-labelledby="results-title" aria-live="polite">
            <div className="mb-7">
              <h2 id="results-title" className="text-xl font-semibold tracking-tight text-white">EMI results</h2>
              <p className="mt-1 text-sm text-slate-300">Your estimated repayment summary.</p>
            </div>

            {result ? (
              <div className="emi-results-enter">
                <div className="rounded-2xl bg-gradient-to-br from-blue-700 to-[#1d4f91] p-6 text-white shadow-[0_14px_30px_-20px_rgba(59,130,246,0.8)] sm:p-7">
                  <p className="text-sm font-medium text-blue-100">Monthly EMI</p>
                  <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    {currencyFormatter.format(result.monthlyEmi)}
                  </p>
                  <p className="mt-3 text-sm text-blue-100">
                    For {result.numberOfMonths} monthly payments
                  </p>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4 rounded-xl border border-white/10 bg-white/[0.055] p-4 sm:p-5">
                  <div>
                    <dt className="text-xs text-slate-300">Total principal</dt>
                    <dd className="mt-1.5 break-words text-base font-semibold tabular-nums text-white sm:text-lg">
                      {currencyFormatter.format(Number(loanAmount))}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-300">Total interest</dt>
                    <dd className="mt-1.5 break-words text-base font-semibold tabular-nums text-white sm:text-lg">
                      {currencyFormatter.format(result.totalInterest)}
                    </dd>
                  </div>
                  <div className="col-span-2 flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
                    <dt className="text-sm font-medium text-slate-200">Total payment</dt>
                    <dd className="break-words text-right text-lg font-semibold tabular-nums text-white sm:text-xl">
                      {currencyFormatter.format(result.totalPayment)}
                    </dd>
                  </div>
                </dl>
                <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.055] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">Payment breakdown</h3>
                    <span className="text-xs text-slate-300">Principal vs. interest</span>
                  </div>
                  <div
                    className="flex h-2.5 overflow-hidden rounded-full bg-blue-100"
                    role="img"
                    aria-label={`Payment breakdown: ${principalShare.toFixed(0)}% principal and ${(100 - principalShare).toFixed(0)}% interest`}
                  >
                    <div className="emi-breakdown-fill h-full rounded-l-full bg-blue-400" style={{ width: `${principalShare}%` }} />
                    <div className="emi-breakdown-fill h-full rounded-r-full bg-sky-200" style={{ width: `${100 - principalShare}%` }} />
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs text-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
                        Principal <span className="text-slate-400">({principalShare.toFixed(1)}%)</span>
                      </span>
                      <span className="font-medium tabular-nums text-white">{currencyFormatter.format(Number(loanAmount))}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky-200" aria-hidden="true" />
                        Interest <span className="text-slate-400">({(100 - principalShare).toFixed(1)}%)</span>
                      </span>
                      <span className="font-medium tabular-nums text-white">{currencyFormatter.format(result.totalInterest)}</span>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-300">
                  This estimate uses the reducing-balance method. Actual lender terms and fees may vary.
                </p>
              </div>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.11),transparent_65%)] px-5 py-8 text-center sm:px-7">
                <svg className="mb-5 h-[100px] w-[150px] text-blue-200" viewBox="0 0 150 100" fill="none" aria-hidden="true">
                  <path d="M19 79.5h112" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="32" y="54" width="14" height="25" rx="4" fill="#60A5FA" fillOpacity=".3" />
                  <rect x="56" y="41" width="14" height="38" rx="4" fill="#60A5FA" fillOpacity=".52" />
                  <rect x="80" y="27" width="14" height="52" rx="4" fill="#60A5FA" fillOpacity=".76" />
                  <path d="m27 47 26-13 22 4 31-22" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="106" cy="16" r="3.5" fill="#BFDBFE" />
                  <rect x="96" y="54" width="35" height="26" rx="7" fill="#102B4B" stroke="#93C5FD" strokeOpacity=".65" />
                  <path d="M103 62h21M103 68h8M118 68h6M103 74h8M118 74h6" stroke="#BFDBFE" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <h3 className="font-semibold text-white">Your estimate, at a glance</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-300">
                  Enter your loan details or try the sample to reveal your monthly EMI and repayment breakdown.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[11px] font-medium text-slate-300">
                  <span>Monthly EMI</span><span className="text-blue-400" aria-hidden="true">•</span>
                  <span>Interest cost</span><span className="text-blue-400" aria-hidden="true">•</span>
                  <span>Total repayment</span>
                </div>
              </div>
            )}
          </section>
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-5 text-slate-500">
          EMI is an estimate based on the reducing-balance method. Your actual repayment may vary with your lender’s terms, fees, and rate changes.
        </p>
      </div>
    </main>
  )
}
