let socket;

document.getElementById("connectBtn").addEventListener("click", () => {
  const userId = document.getElementById("userId").value;

  socket = io("http://localhost:3000", {
    query: { userId },
  });

  socket.on("connect", () => {
    console.log("Connected with ID:", socket.id);
    alert("Connected to server!");
  });

  socket.on("notification", (msg) => {
    console.log("Notification received:", msg);
    const li = document.createElement("li");
    li.textContent = msg;
    document.getElementById("notifList").appendChild(li);
  });

  socket.on("disconnect", () => console.log("Disconnected"));
});
