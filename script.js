(function () {
  const screen = document.getElementById("screen");
  const keypad = document.querySelector(".calculator__keypad");
  const themeToggle = document.getElementById("theme-toggle");
  const calculator = document.querySelector(".calculator");

  let currentValue = "0";
  let previousValue = null;
  let operator = null;
  let overwrite = true;

  function formatNumber(value) {
    if (value === "" || value === "-") return value;
    const [intPart, decPart] = value.split(".");
    const formattedInt = new Intl.NumberFormat("en-US").format(Number(intPart || 0));
    const sign = intPart.startsWith("-") && !formattedInt.startsWith("-") ? "-" : "";
    return decPart !== undefined ? `${sign}${formattedInt}.${decPart}` : `${sign}${formattedInt}`;
  }

  function updateScreen() {
    if (previousValue !== null && operator !== null) {
      const displayCurrent = overwrite ? "" : formatNumber(currentValue);
      screen.textContent = `${formatNumber(previousValue)} ${operator} ${displayCurrent}`.trimEnd();
    } else {
      screen.textContent = formatNumber(currentValue);
    }
  }

  function inputDigit(digit) {
    if (overwrite) {
      currentValue = digit === "." ? "0." : digit;
      overwrite = false;
      return;
    }

    if (digit === "." && currentValue.includes(".")) return;
    if (currentValue === "0" && digit !== ".") {
      currentValue = digit;
      return;
    }

    currentValue += digit;
  }

  function chooseOperator(nextOperator) {
    if (previousValue !== null && !overwrite) {
      calculate();
    }
    previousValue = currentValue;
    operator = nextOperator;
    overwrite = true;
  }

  function calculate() {
    if (operator === null || previousValue === null) return;

    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    let result;

    switch (operator) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "x":
        result = prev * current;
        break;
      case "/":
        result = current === 0 ? NaN : prev / current;
        break;
      default:
        return;
    }

    currentValue = Number.isNaN(result) ? "0" : trimFloat(result);
    previousValue = null;
    operator = null;
    overwrite = true;
  }

  function trimFloat(value) {
    return parseFloat(value.toFixed(10)).toString();
  }

  function deleteLast() {
    if (overwrite) return;
    currentValue = currentValue.slice(0, -1);
    if (currentValue === "" || currentValue === "-") {
      currentValue = "0";
      overwrite = true;
    }
  }

  function reset() {
    currentValue = "0";
    previousValue = null;
    operator = null;
    overwrite = true;
  }

  keypad.addEventListener("click", (event) => {
    const key = event.target.closest(".key");
    if (!key) return;

    const { key: digit, operator: op, action } = key.dataset;

    if (digit !== undefined) {
      inputDigit(digit);
    } else if (op !== undefined) {
      chooseOperator(op);
    } else if (action === "equals") {
      calculate();
    } else if (action === "delete") {
      deleteLast();
    } else if (action === "reset") {
      reset();
    }

    updateScreen();
  });

  // ---------- Theme handling ----------
  const THEME_KEY = "calculator-theme";

  function applyTheme(theme) {
    calculator.dataset.theme = theme;
    themeToggle.setAttribute("aria-valuenow", theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  function getInitialTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "2" : "1";
  }

  themeToggle.addEventListener("click", () => {
    const current = Number(themeToggle.getAttribute("aria-valuenow"));
    const next = (current % 3) + 1;
    applyTheme(String(next));
  });

  applyTheme(getInitialTheme());
  updateScreen();
})();
