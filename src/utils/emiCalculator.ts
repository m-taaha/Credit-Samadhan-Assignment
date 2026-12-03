/** Values needed to calculate a reducing-balance loan EMI. */
export interface EMIInput {
  loanAmount: number
  annualInterestRate: number
  tenureYears: number
}

/** Calculated repayment figures. Monetary values are in the same currency as loanAmount. */
export interface EMIOutput {
  monthlyEmi: number
  totalPayment: number
  totalInterest: number
  numberOfMonths: number
}

/**
 * Calculates a fixed monthly payment for a loan whose interest is charged on
 * the remaining balance. Invalid values are rejected with a descriptive error.
 */
export function calculateEMI({
  loanAmount,
  annualInterestRate,
  tenureYears,
}: EMIInput): EMIOutput {
  if (!Number.isFinite(loanAmount) || loanAmount <= 0) {
    throw new Error('Loan amount must be a finite number greater than zero.')
  }

  if (!Number.isFinite(annualInterestRate) || annualInterestRate < 0) {
    throw new Error(
      'Annual interest rate must be a finite number greater than or equal to zero.',
    )
  }

  if (!Number.isFinite(tenureYears) || tenureYears <= 0) {
    throw new Error('Tenure must be a finite number greater than zero.')
  }

  const numberOfMonths = tenureYears * 12
  if (!Number.isSafeInteger(numberOfMonths) || numberOfMonths <= 0) {
    throw new Error('Tenure must result in a positive whole number of months.')
  }

  const monthlyInterestRate = annualInterestRate / 12 / 100

  // With no interest, divide the principal equally across all months.
  const monthlyEmi =
    monthlyInterestRate === 0
      ? loanAmount / numberOfMonths
      : (loanAmount *
          monthlyInterestRate *
          (1 + monthlyInterestRate) ** numberOfMonths) /
        ((1 + monthlyInterestRate) ** numberOfMonths - 1)

  const totalPayment = monthlyEmi * numberOfMonths

  return {
    monthlyEmi,
    totalPayment,
    totalInterest: totalPayment - loanAmount,
    numberOfMonths,
  }
}
