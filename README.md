# Credit Samadhaan Loan EMI Calculator

A responsive loan calculator that estimates a borrower's monthly EMI, total interest, and total repayment from the loan amount, annual interest rate, and tenure.

## Features

- Enter a loan amount in Indian rupees, annual interest rate, and tenure in years.
- Calculate the monthly EMI using the reducing-balance method.
- View the total interest and total payment alongside the EMI.
- Validate values, including that the tenure converts to a whole number of months.
- Reset all inputs and results.
- Display amounts in Indian currency format.

## Technology

- React
- Vite
- TypeScript
- Tailwind CSS v4

## EMI formula

The calculator uses the standard reducing-balance formula:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

`P` is the principal (loan amount), `r` is the monthly interest rate as a decimal, and `n` is the number of monthly payments. The annual percentage rate is divided by 12 and by 100 to get `r`; tenure in years is multiplied by 12 to get `n`. For a zero-interest loan, the principal is divided evenly across the monthly payments.

## Setup

Install [Node.js](https://nodejs.org/) and npm, then clone this repository and change into its directory. Install the project dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the production application:

```bash
npm run build
```

## Example

For a loan of **₹5,00,000**, at **10% annual interest**, over **5 years**:

- Monthly EMI: **₹10,623.52**
- Total interest: **₹1,37,411.34**
- Total payment: **₹6,37,411.34**
- Number of monthly payments: **60**

Figures are calculated at full precision and rounded for display.

## Project structure

```text
src/
├── components/
│   └── EmiCalculator.tsx   # Calculator form, validation, and results
├── utils/
│   └── emiCalculator.ts    # EMI calculation and input checks
├── App.tsx                 # Application component
├── index.css               # Tailwind CSS entry point
└── main.tsx                # React application entry point
```
