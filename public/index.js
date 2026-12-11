const eventSource = new EventSource("/live");

const investForm = document.getElementById("invest-form");
const connectionStatus = document.getElementById("connection-status");
const priceDisplay = document.getElementById("price-display");
const investmentAmt = document.getElementById("investment-amount");
const investBtn = document.getElementById("invest-btn");
const dialog = document.getElementById("dialog");
const investmentSummary = document.getElementById("investment-summary");
const dialogCloseBtn = document.getElementById("dialog-close");

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  const price = data.price;
  investBtn.disabled = false;
  connectionStatus.textContent = "Live Prices 🟢";
  priceDisplay.textContent = price;
};

eventSource.onerror = () => {
  console.log("Connection Failed...");
};

investForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  dialog.show();
  investBtn.disabled = true;
  investmentSummary.textContent = `You just bought ${Math.round((investmentAmt.value / priceDisplay.textContent) * 1000) / 1000}
  grams for ₹${investmentAmt.value}. \n You will receive documentation shortly.`;
  try {
    const response = await fetch("/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(`${new Date().toLocaleString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })},
amount paid: ₹${investmentAmt.value},
price per gm: ₹${priceDisplay.textContent},
gold sold: ${Math.round((investmentAmt.value / priceDisplay.textContent) * 1000) / 1000} gm \n\n`),
    });
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }
  } catch (err) {
    console.log("Failed to save data:", err);
  }
});

dialogCloseBtn.addEventListener("click", () => {
  dialog.close();
  investBtn.disabled = false;
});
