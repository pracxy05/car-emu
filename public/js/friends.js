// Elements
const playerNameInput = document.getElementById("playerName");
const createRoomBtn = document.getElementById("createRoom");
const joinRoomBtn = document.getElementById("joinRoom");
const roomStatus = document.getElementById("roomStatus");

// Create room
createRoomBtn.addEventListener("click", async () => {
  const name = playerNameInput.value.trim();
  if (!name) return alert("Please enter your name");

  const res = await fetch("/api/rooms/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });

  const data = await res.json();
  if (data.success) {
    localStorage.setItem("playerName", name);
    localStorage.setItem("roomId", data.roomId);
    roomStatus.textContent = `✅ Room created. Share Room ID: ${data.roomId}`;
  } else {
    roomStatus.textContent = "❌ Failed to create room.";
  }
});

// Join room
joinRoomBtn.addEventListener("click", async () => {
  const name = playerNameInput.value.trim();
  const roomId = prompt("Enter Room ID:");
  if (!name || !roomId) return;

  const res = await fetch("/api/rooms/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, roomId })
  });

  const data = await res.json();
  if (data.success) {
    localStorage.setItem("playerName", name);
    localStorage.setItem("roomId", roomId);
    roomStatus.textContent = `✅ Joined Room ${roomId}`;
  } else {
    roomStatus.textContent = "❌ Failed to join room.";
  }
});
