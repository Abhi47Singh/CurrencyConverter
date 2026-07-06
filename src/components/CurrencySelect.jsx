import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { currencyFlags } from "../flag"; // adjust path if needed
import coin from "../coin.png";

function CurrencySelect({ code, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [menuStyles, setMenuStyles] = useState({
    top: 0,
    left: 0,
    width: 0,
    transform: "",
  });
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const currencyData = useMemo(() => {
    if (!code) return {};
    return code.eur && typeof code.eur === "object" ? code.eur : code;
  }, [code]);

  const filteredEntries = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return Object.keys(currencyData).filter((key) => {
      if (!term) return true;
      return key.toLowerCase().startsWith(term);
    });
  }, [currencyData, searchTerm]);

  useEffect(() => {
    function updateMenuPosition() {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const isMobile = window.innerWidth <= 640;
      const width = isMobile
        ? Math.min(window.innerWidth - 32, 340)
        : rect.width;

      if (isMobile) {
        setMenuStyles({
          top: window.innerHeight / 2,
          left: "50%",
          width,
          transform: "translate(-50%, -50%)",
        });
      } else {
        setMenuStyles({
          top: rect.bottom,
          left: rect.left,
          width,
          transform: "none",
        });
      }
    }

    if (open) {
      updateMenuPosition();
      window.addEventListener("resize", updateMenuPosition);
      window.addEventListener("scroll", updateMenuPosition, true);
    }

    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedFlag = currencyFlags[value?.toLowerCase()];

  const menu = (
    <div
      ref={menuRef}
      style={{
        position: "fixed",
        top: menuStyles.top,
        left: menuStyles.left,
        width: menuStyles.width,
        transform: menuStyles.transform,
        boxSizing: "border-box",
      }}
      className="max-h-72 overflow-hidden rounded-xl border border-white/20 bg-black/80 backdrop-blur-xl shadow-2xl z-2000 text-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter by code or country"
          className="flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white placeholder:text-slate-300 outline-none"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-white hover:text-slate-200"
          aria-label="Close currency list"
        >
          ✕
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto">
        {filteredEntries.length > 0 ? (
          filteredEntries.map((key) => {
            const flag = currencyFlags[key.toLowerCase()];
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                  setSearchTerm("");
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-white hover:bg-blue-500/30 transition justify-evenly"
              >
                {flag ? (
                  <img
                    src={`https://flagcdn.com/w40/${flag}.png`}
                    className="w-6 h-4 rounded"
                    alt={key}
                  />
                ) : (
                  <img src={coin} className="w-4 h-4 rounded" alt="coin" />
                )}

                <span className="font-bold uppercase w-14 text-left text-white">
                  {key}
                </span>
              </button>
            );
          })
        ) : (
          <div className="px-4 py-3 text-sm text-slate-300">
            No matching currency found.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full relative" ref={wrapperRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) {
            setSearchTerm("");
          }
        }}
        className="w-full bg-black/30 backdrop-blur-md text-white border border-white/20 rounded-lg px-3 py-2 flex justify-between items-center"
      >
        <span className="flex items-center">
          {selectedFlag ? (
            <img
              src={`https://flagcdn.com/w40/${selectedFlag}.png`}
              className="w-6 h-4 rounded mr-2"
              alt={value}
            />
          ) : (
            <img src={coin} className="w-4 h-4 rounded mr-2" alt="coin" />
          )}

          <span className="font-semibold uppercase">{value}</span>
        </span>

        <span>{open ? "▲" : "▼"}</span>
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(menu, document.body)
        : null}
    </div>
  );
}

export default CurrencySelect;
