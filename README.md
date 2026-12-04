# 2026 Roth Conversion & Medicare IRMAA Margin Calculator

A standalone local and web calculator for estimating how much Traditional IRA / 401(k) / 403(b) money you can convert to a Roth IRA in **2026** without crossing a Medicare Part B & Part D **IRMAA $1 cliff** in **2028** (2-year lookback).

## Key Features

- **3 Benchmark Modes:**
  - **Projected 2028 Brackets (~2.7% CPI):** Default planning target for 2026 Roth conversions (`$230,000` MFJ / `$115,000` Single for Tier 0).
  - **Official 2027 Brackets:** Conservative safe floor (`$224,000` MFJ / `$112,000` Single) protecting against zero-inflation adjustments.
  - **Official 2026 Brackets:** Ultra-conservative floor (`$218,000` MFJ / `$109,000` Single).
- **Custom Safety Cushion:** Set a dollar buffer (default `$3,000`) below the hard IRMAA threshold to guard against year-end mutual fund distributions, dividends, or bank interest.
- **Accurate IRMAA MAGI Formula:**
  - Automatically computes the taxable portion of Social Security (up to **85% max** under IRS provisional income rules).
  - Counts **100%** of RMDs, pensions, Roth conversions, taxable interest, dividends, net capital gains, and **tax-exempt municipal bond interest** (Form 1040 Line 2a).
- **Household Surcharge Calculation:** Calculates annual Part B + Part D IRMAA surcharges for 1 or 2 spouses on Medicare.

## Run Locally

Open `index.html` directly in Chrome or Safari—no installation required.

## Disclaimer

Educational planning tool only, not tax or Medicare advice. Official 2028 IRMAA brackets and premium surcharges will be published by CMS in late 2027.
