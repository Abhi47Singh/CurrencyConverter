import { memo } from "react";
import CurrencySelect from "./CurrencySelect";

function Card({ code, currency, setCurrency, title, amount, onAmountChange }) {
  return (
    <div className="w-full flex flex-col md:flex-row rounded-2xl border border-blue-200/30 bg-blue-400/10 backdrop-blur-md shadow-lg justify-center items-center font-mono pt-3 pb-3 gap-5 overflow-visible">
      <div className="w-full md:w-1/2 flex flex-col items-start md:items-start pl-4 pr-4 gap-5 relative z-0">
        <p>{title === "From" ? "From" : "To"}</p>
        <input
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          type="number"
          placeholder="0"
          min={0}
          className="outline-none w-full bg-black/30 backdrop-blur-md text-white border border-white/20 rounded-lg px-3 py-2"
        />
      </div>

      <div className="w-full md:w-1/2 flex flex-col items-end md:items-end pr-4 pl-4 gap-5">
        <p>Currency Type</p>
        <CurrencySelect code={code} value={currency} onChange={setCurrency} />
      </div>
    </div>
  );
}

export default memo(Card);
