import React from "react";

function Swap({ handleSwap }) {
  return (
    <button
      className="font-mono
            rounded-3xl
            border border-green-400
            bg-green-800/30
            backdrop-blur-md
            shadow-lg
            px-4 py-2 text-2xl sm:px-6 sm:text-3xl"
      onClick={handleSwap}
    >
      Swap
    </button>
  );
}

export default Swap;
