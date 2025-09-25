// public/js/main.js
// Handles payment via backend and stores expiry in localStorage
const payBtn = document.getElementById('payBtn');
const playBtn = document.getElementById('playBtn');
const statusBox = document.getElementById('status');

async function refreshStatus() {
  const paid = localStorage.getItem('paid') === 'true';
  const expiry = localStorage.getItem('expiry') ? parseInt(localStorage.getItem('expiry')) : 0;
  const now = Date.now();

  if (paid && expiry > now) {
    const minutesLeft = Math.floor((expiry - now) / 60000);
    statusBox.textContent = `✅ Paid! You can play now. (Time left: ${minutesLeft} min)`;
    payBtn.style.display = "inline-block";   // allow paying again even before expiry
    playBtn.style.display = "inline-block";
  } else {
    localStorage.removeItem('paid');
    localStorage.removeItem('expiry');
    statusBox.textContent = "Not paid yet";
    payBtn.style.display = "inline-block";
    playBtn.style.display = "none";
  }
}

payBtn.addEventListener('click', async () => {
  try {
    payBtn.disabled = true;
    payBtn.textContent = "Processing...";

    const currentExpiry = localStorage.getItem('expiry') || 0;

    const res = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 10, currentExpiry })
    });
    if (!res.ok) throw new Error("Payment failed");
    const data = await res.json();

    // store updated expiry
    localStorage.setItem('paid', 'true');
    localStorage.setItem('expiry', String(data.expiry));

    refreshStatus();
    alert("Payment successful! Your playtime has been extended.");
  } catch (e) {
    console.error(e);
    alert("Payment failed. Try again.");
  } finally {
    payBtn.disabled = false;
    payBtn.textContent = "💳 Pay ₹10";
  }
});

window.addEventListener('load', refreshStatus);
