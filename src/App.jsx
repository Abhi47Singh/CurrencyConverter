import { useCallback, useEffect, useMemo, useState } from "react";
// 1. FIXED PATH: Changed from "../src/bg.jpeg" to "./bg.jpeg"
import bg from "./bg.jpeg";
import Card from "./components/Card";
import Swap from "./components/Swap";

// API endpoint is constant and stable across renders.
const EXCHANGE_VALUE_URL =
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/eur.json";

function App() {
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [exchangeRate, setExchangeRate] = useState(null);
  const [fromAmount, setFromAmount] = useState(1);
  const [toAmount, setToAmount] = useState(0);
  const [lastEdited, setLastEdited] = useState("from");

  // Memoized rates object derived from the API response.
  const rates = useMemo(() => {
    if (!exchangeRate) return null;

    return exchangeRate.eur && typeof exchangeRate.eur === "object"
      ? exchangeRate.eur
      : exchangeRate;
  }, [exchangeRate]);

  // Stable helper for currency conversion ratio.
  const getRate = useCallback(
    (from, to) => {
      if (!rates) return 0;
      const fromRate = rates[from.toLowerCase()];
      const toRate = rates[to.toLowerCase()];
      if (!fromRate || !toRate) return 0;
      return toRate / fromRate;
    },
    [rates],
  );

  // Helper to format numeric currency values.
  const formatNumber = useCallback((num) => {
    if (Number.isNaN(num) || !Number.isFinite(num)) return "";
    return Number(num.toFixed(6));
  }, []);

  // Update the target amount when the user edits the source amount.
  const updateToAmount = useCallback(
    (value) => {
      const numericValue = Number(value);
      setLastEdited("from");

      if (Number.isNaN(numericValue)) {
        setFromAmount(0);
        setToAmount(0);
        return;
      }

      const rate = getRate(fromCurrency, toCurrency);
      setFromAmount(numericValue);
      setToAmount(formatNumber(numericValue * rate));
    },
    [fromCurrency, toCurrency, getRate, formatNumber],
  );

  // Update the source amount when the user edits the target amount.
  const updateFromAmount = useCallback(
    (value) => {
      const numericValue = Number(value);
      setLastEdited("to");

      if (Number.isNaN(numericValue)) {
        setFromAmount(0);
        setToAmount(0);
        return;
      }

      const rate = getRate(toCurrency, fromCurrency);
      setToAmount(numericValue);
      setFromAmount(formatNumber(numericValue * rate));
    },
    [fromCurrency, toCurrency, getRate, formatNumber],
  );

  // Swap active currencies while preserving the entered value.
  const handleSwap = useCallback(() => {
    const previousFromAmount = fromAmount;
    const previousToAmount = toAmount;
    const previousFromCurrency = fromCurrency;
    const previousToCurrency = toCurrency;

    setFromCurrency(previousToCurrency);
    setToCurrency(previousFromCurrency);
    setLastEdited("from");

    const swapAmount =
      lastEdited === "from" ? previousFromAmount : previousToAmount;
    setFromAmount(swapAmount);
    setToAmount(
      formatNumber(
        swapAmount * getRate(previousToCurrency, previousFromCurrency),
      ),
    );
  }, [
    fromAmount,
    fromCurrency,
    getRate,
    lastEdited,
    toAmount,
    toCurrency,
    formatNumber,
  ]);

  useEffect(() => {
    async function getExchangeRate() {
      const res = await fetch(EXCHANGE_VALUE_URL);
      const data = await res.json();
      setExchangeRate(data);
    }

    getExchangeRate();
  }, []);

  // Recalculate values when currency selection or rates update.
  useEffect(() => {
    if (!rates) return;

    if (lastEdited === "from") {
      const nextToAmount = formatNumber(
        fromAmount * getRate(fromCurrency, toCurrency),
      );
      if (nextToAmount !== toAmount) {
        setToAmount(nextToAmount);
      }
      return;
    }

    const nextFromAmount = formatNumber(
      toAmount * getRate(toCurrency, fromCurrency),
    );
    if (nextFromAmount !== fromAmount) {
      setFromAmount(nextFromAmount);
    }
  }, [
    fromAmount,
    fromCurrency,
    getRate,
    lastEdited,
    rates,
    toAmount,
    toCurrency,
    formatNumber,
  ]);

  const handleUserInput = useCallback(
    (value, field) => {
      if (field === "from") {
        updateToAmount(value);
      } else {
        updateFromAmount(value);
      }
    },
    [updateFromAmount, updateToAmount],
  );

  return (
    <>
      {/* 2. FIXED BACKGROUND: Removed bg-[url(...)] from className and used style instead */}
      <div
        className="min-h-screen w-full bg-cover bg-center bg-no-repeat flex justify-center items-center text-2xl text-white font-semibold font-mono p-4 overflow-x-hidden"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <div
          className="
            w-full max-w-[650px]
            flex
            justify-center
            items-center
            rounded-2xl
            border border-blue-200/30
            bg-blue-400/10
            backdrop-blur-md
            shadow-lg
            p-5 sm:p-6
            flex-col
            gap-5"
        >
          <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold mb-5 text-center">
            Currency Converter
          </h1>

          <Card
            code={exchangeRate}
            currency={fromCurrency}
            setCurrency={setFromCurrency}
            title="From"
            amount={fromAmount}
            onAmountChange={(value) => handleUserInput(value, "from")}
          />

          <Swap handleSwap={handleSwap} />

          <Card
            code={exchangeRate}
            currency={toCurrency}
            setCurrency={setToCurrency}
            title="To"
            amount={toAmount}
            onAmountChange={(value) => handleUserInput(value, "to")}
          />
        </div>
      </div>
    </>
  );
}

export default App;
