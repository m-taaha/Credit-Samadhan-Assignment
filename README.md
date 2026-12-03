# Loan EMI Calculator

A responsive, interactive loan EMI calculator that estimates monthly repayments and shows how the total payment is split between principal and interest. Developed for the **Credit Samadhaan Stage 2 Frontend Developer assessment**.

**[Open the live demo](https://credit-samadhaan-assignment.vercel.app/)**

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)

## UI preview

![Loan EMI Calculator UI](./public/ui/ui.png)

*The screenshot shows the calculator interface, including the loan controls and repayment summary.*

## Features

- Enter a loan amount and annual interest rate, with Indian rupee formatting for results.
- Choose loan tenure in whole **years** or whole **months**. The range slider stays in sync with the numeric input.
- Calculate monthly EMI, total principal, total interest, total payment, and payment count.
- View a principal-versus-interest bar based on the calculated repayment amounts.
- Try a sample calculation for ₹5,00,000 at 10% over 5 years.
- Receive validation messages for invalid values; reset the inputs and results at any time.
- Use the responsive calculator on desktop, tablet, or mobile screens.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React | Builds the interactive calculator interface. |
| TypeScript | Adds types to the application and calculation utility. |
| Vite | Runs the development server and builds the production app. |
| Tailwind CSS v4 | Styles the responsive interface. |
| `@tailwindcss/vite` | Integrates Tailwind CSS with Vite. |

## EMI calculation

The calculator uses the reducing-balance EMI formula:

$$
\mathrm{EMI} = \frac{P \times r \times (1+r)^n}{(1+r)^n - 1}
$$

Where:

- $P$ is the principal loan amount.
- $r$ is the monthly interest rate as a decimal.
- $n$ is the number of monthly payments.

The annual interest rate is converted to a monthly decimal rate:

$$
r = \frac{\text{annual interest rate}}{12 \times 100}
$$

Tenure in years is converted to months by multiplying by 12. When tenure is entered in months, that whole-month value is used directly. The utility handles zero-interest loans separately, dividing the principal by the number of months to avoid division by zero.

Total payment is calculated as **monthly EMI × number of months**. Total interest is **total payment − principal**. Calculations retain precision; amounts are formatted to two decimal places for display.

## Example calculation

For a principal of ₹5,00,000, an annual interest rate of 10%, and a 5-year tenure:

| Result | Amount |
| --- | ---: |
| Monthly EMI | ₹10,623.52 |
| Total payment | ₹6,37,411.34 |
| Total interest | ₹1,37,411.34 |
| Monthly payments | 60 |

The figures above are verified using the project’s `calculateEMI` utility.

## Getting started

### Prerequisites

- Node.js
- npm

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd samadhan-assignment
npm install
```

Replace `<repository-url>` with the URL of your GitHub repository.

## Run the project

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally after building:

```bash
npm run preview
```

Run the configured ESLint checks:

```bash
npm run lint
```

## Validation notes

The form requires a finite loan amount greater than zero, a finite annual interest rate of zero or more, and a finite positive tenure. Tenure must be a whole number in the selected unit, and it must resolve to a positive whole number of months. The calculation utility also validates its inputs and throws descriptive errors. Results are estimates using the reducing-balance method; actual lender terms, fees, and rates may change the repayment amount.

## Project structure

```text
.
├── .gitignore
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── ui/
│       └── ui.png
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   └── EmiCalculator.tsx
│   ├── utils/
│   │   └── emiCalculator.ts
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── eslint.config.js
```

The calculator UI and controls are in `src/components/EmiCalculator.tsx`; the reducing-balance calculation is in `src/utils/emiCalculator.ts`. `src/main.tsx` mounts the React app, and `src/index.css` loads Tailwind and the global interaction styles.
