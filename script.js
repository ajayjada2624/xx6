const symbols = [
  { glyph: "7", name: "Lucky Seven" },
  { glyph: "◆", name: "Diamond" },
  { glyph: "★", name: "Star" },
  { glyph: "♠", name: "Spade" },
  { glyph: "X", name: "XX6" }
];

let balance = 2500;
let bet = 50;
let spinning = false;

const reels = [...document.querySelectorAll(".reel")];
const spinButton = document.getElementById("spinButton");
const betValue = document.getElementById("betValue");
const winValue = document.getElementById("winValue");
const headerBalance = document.getElementById("headerBalance");
const statusText = document.getElementById("statusText");
const toast = document.getElementById("toast");

function formatNumber(value) {
  return value.toLocaleString("en-US");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function updateBalance() {
  headerBalance.textContent = formatNumber(balance);
}

function setSymbol(reel, symbol) {
  reel.querySelector(".symbol span").textContent = symbol.glyph;
  reel.querySelector(".symbol").setAttribute("aria-label", symbol.name);
}

function randomSymbol() {
  return symbols[Math.floor(Math.random() * symbols.length)];
}

function spin() {
  if (spinning) return;
  if (balance < bet) {
    balance = 2500;
    updateBalance();
    bet = 50;
    betValue.textContent = bet;
    showToast("Free coins refreshed");
  }

  spinning = true;
  balance -= bet;
  updateBalance();
  winValue.textContent = "0";
  statusText.textContent = "REELS SPINNING";
  spinButton.disabled = true;

  reels.forEach((reel) => reel.classList.add("spinning"));

  const finalSymbols = [];
  reels.forEach((reel, index) => {
    const interval = setInterval(() => setSymbol(reel, randomSymbol()), 90);

    setTimeout(() => {
      clearInterval(interval);
      reel.classList.remove("spinning");
      const result = randomSymbol();
      finalSymbols[index] = result;
      setSymbol(reel, result);

      if (index === reels.length - 1) finishSpin(finalSymbols);
    }, 900 + index * 420);
  });
}

function finishSpin(finalSymbols) {
  let payout = 0;
  const first = finalSymbols[0].glyph;
  const allMatch = finalSymbols.every((symbol) => symbol.glyph === first);

  if (allMatch) {
    const multiplier = first === "7" ? 12 : first === "X" ? 10 : 6;
    payout = bet * multiplier;
  } else if (finalSymbols.some((symbol) => symbol.glyph === "★")) {
    payout = bet * 2;
  }

  if (payout > 0) {
    balance += payout;
    statusText.textContent = allMatch ? "JACKPOT! XX6 COMBO" : "STAR BONUS!";
    winValue.textContent = formatNumber(payout);
    showToast(`You won ${formatNumber(payout)} virtual coins`);
  } else {
    statusText.textContent = "TRY AGAIN";
  }

  updateBalance();
  spinning = false;
  spinButton.disabled = false;
}

document.getElementById("betDown").addEventListener("click", () => {
  if (spinning) return;
  bet = Math.max(10, bet - 10);
  betValue.textContent = bet;
});

document.getElementById("betUp").addEventListener("click", () => {
  if (spinning) return;
  bet = Math.min(200, bet + 10);
  betValue.textContent = bet;
});

spinButton.addEventListener("click", spin);
