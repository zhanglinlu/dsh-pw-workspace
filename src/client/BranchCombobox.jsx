import React from "react";
import { filterBranchCandidates } from "./logic.js";

function optionElementId(listId, index) {
  return `${listId}-option-${index}`;
}

/**
 * A branch-name input that opens a selectable dropdown. Typing filters the
 * candidates by fuzzy match, while still allowing an arbitrary new branch name.
 */
export function BranchCombobox({
  id,
  value,
  onChange,
  options,
  placeholder = "",
  ariaLabel,
  ariaInvalid = false,
  ariaDescribedBy,
  t,
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const comboRef = React.useRef(null);
  const inputRef = React.useRef(null);
  const listId = `${id}-listbox`;
  const allOptions = filterBranchCandidates(options, "");
  const filtered = open ? filterBranchCandidates(options, query) : [];
  const currentIndex = activeIndex >= 0 && activeIndex < filtered.length ? activeIndex : -1;
  const activeOption = currentIndex === -1 ? null : filtered[currentIndex];

  function closeList() {
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }

  function openAll() {
    setQuery("");
    setActiveIndex(-1);
    setOpen(true);
  }

  function chooseBranch(branch) {
    onChange(branch);
    closeList();
  }

  function handleInputChange(event) {
    const nextValue = event.target.value;
    onChange(nextValue);
    setQuery(nextValue);
    setOpen(true);
    setActiveIndex(filterBranchCandidates(options, nextValue).length > 0 ? 0 : -1);
  }

  function handleInputKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) {
        setQuery("");
        setOpen(true);
        setActiveIndex(allOptions.length > 0 ? 0 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex((currentIndex + 1) % filtered.length);
      }
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setQuery("");
        setOpen(true);
        setActiveIndex(allOptions.length > 0 ? allOptions.length - 1 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex(currentIndex < 0 ? filtered.length - 1 : (currentIndex - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (event.key === "Enter" && activeOption !== null) {
      event.preventDefault();
      chooseBranch(activeOption);
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      closeList();
    }
  }

  function handleToggle() {
    if (open) closeList();
    else {
      openAll();
      inputRef.current?.focus();
    }
  }

  function handleBlur(event) {
    const next = event.relatedTarget;
    if (next === null || !comboRef.current?.contains(next)) closeList();
  }

  React.useEffect(() => {
    if (!open) return undefined;
    function handleOutsideMouseDown(event) {
      if (comboRef.current !== null && !comboRef.current.contains(event.target)) closeList();
    }
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () => document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [open]);

  return (
    <div className="dspw-combo" ref={comboRef} onBlur={handleBlur}>
      <input
        ref={inputRef}
        id={id}
        className="dspw-input dspw-combo-input"
        value={value}
        onChange={handleInputChange}
        onFocus={() => {
          if (!open) openAll();
        }}
        onClick={() => {
          if (!open) openAll();
        }}
        onKeyDown={handleInputKeyDown}
        placeholder={placeholder}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && currentIndex >= 0 ? optionElementId(listId, currentIndex) : undefined}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        autoComplete="off"
        spellCheck={false}
      />
      <button
        type="button"
        className="dspw-combo-toggle"
        aria-label={t("branchShowOptions")}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleToggle}
      >
        <span aria-hidden="true">▾</span>
      </button>
      {open ? (
        <div className="dspw-combo-menu">
          {filtered.length === 0 ? (
            <p className="dspw-combo-empty" role="status">
              {t("branchNoMatches")}
            </p>
          ) : (
            <ul className="dspw-combo-list" id={listId} role="listbox" aria-label={t("branchOptionsLabel")}>
              {filtered.map((branch, index) => (
                <li
                  key={branch}
                  id={optionElementId(listId, index)}
                  className="dspw-combo-option"
                  role="option"
                  aria-selected={branch === value}
                  data-active={index === currentIndex ? "true" : "false"}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => chooseBranch(branch)}
                >
                  <span className="dspw-combo-option-text dspw-mono">{branch}</span>
                  {branch === value ? (
                    <span className="dspw-combo-check" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
          <p className="dspw-combo-foot">{t("branchSearchHint")}</p>
        </div>
      ) : null}
    </div>
  );
}
