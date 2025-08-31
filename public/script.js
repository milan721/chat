const socket = io();

const form = document.getElementById('form');
const input = document.getElementById('input');
const messages = document.getElementById('messages');

const username = prompt("Enter your name") || "Anonymous";


let pendingMessages = {};

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (input.value) {
    const msg = {
      id: Date.now() + "-" + Math.random().toString(36).substring(2, 9),
      user: username,
      text: input.value,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: "sending"
    };


    addMessage(msg, true);


    pendingMessages[msg.id] = msg;

 
    socket.emit('chat message', msg, (ack) => {
      if (ack === 'ok') {
        updateMessageStatus(msg.id, "delivered");
      } else {
        updateMessageStatus(msg.id, "failed");
      }
    });

    input.value = '';
  }
});

function addMessage(msg, isSender = false) {
  const item = document.createElement('li');
  item.classList.add('message', isSender ? 'sent' : 'received');
  item.setAttribute("data-id", msg.id);

  item.innerHTML = `
    <div class="text">${msg.user}: ${msg.text}</div>
    <div class="meta">
      <span>${msg.time}</span>
      <span class="status-dot status-${msg.status}"></span>
    </div>
  `;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

function updateMessageStatus(id, newStatus) {
  const el = document.querySelector(`[data-id="${id}"] .status-dot`);
  if (el) {
    el.className = `status-dot status-${newStatus}`;
  }
}


socket.on('chat message', (msg) => {
  if (msg.user !== username) {
    msg.status = "delivered";
    addMessage(msg, false);


    setTimeout(() => {
      socket.emit("seen message", msg.id);
    }, 100); 
  }
});


socket.on("message seen", (id) => {
  updateMessageStatus(id, "seen");
});


socket.on("disconnect", () => {
  Object.keys(pendingMessages).forEach(id => {
    updateMessageStatus(id, "failed");
  });
});
