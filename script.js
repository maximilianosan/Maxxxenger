
// ===== Elementos =====
const loginContainer = document.getElementById('login-container');
const appContainer = document.getElementById('app-container');
const loginForm = document.getElementById('login-form');
const profileName = document.getElementById('profile-name');
const mainContent = document.getElementById('main-content');
const notifBadge = document.getElementById('notif-badge');
const sidebar = document.querySelector('aside.sidebar');
const toggleSidebarBtn = document.getElementById('toggle-sidebar-btn');
const navLinks = document.querySelectorAll('nav ul li a');
const sendSound = document.getElementById('sendSound');
const notifySound = document.getElementById('notifySound');
const sidebarAvatar = document.getElementById('sidebar-avatar');

// ===== Login =====
function handleLogin(username) {
  loginContainer.classList.add('hidden');
  appContainer.classList.remove('hidden');
  profileName.textContent = username;
  // set default avatar if none saved
  const savedAvatar = localStorage.getItem('maxx_avatar');
  if (savedAvatar) sidebarAvatar.src = savedAvatar;
  loadSection('welcome');
}

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  if (username === "Maximiliano" && password === "12345") {
    handleLogin(username);
  } else {
    alert('Usuario o contraseña incorrectos.');
  }
});

// ===== Sidebar toggle =====
toggleSidebarBtn.addEventListener('click', () => {
  sidebar.classList.toggle('hide');
  toggleSidebarBtn.title = sidebar.classList.contains('hide') ? "Mostrar menú" : "Ocultar menú";
});

// ===== Notifications setup =====
let notifications = JSON.parse(localStorage.getItem('maxxNotifications')) || [
  { id: 1, text: "📩 Nuevo mensaje de Ana", read: false },
  { id: 2, text: "📅 Evento: reunión mañana a las 10 AM", read: false },
  { id: 3, text: "⭐ Actualización disponible", read: false }
];

function saveNotifications(){ localStorage.setItem('maxxNotifications', JSON.stringify(notifications)); }
function updateNotificationBadge(){ const unread = notifications.filter(n=>!n.read).length; notifBadge.textContent = unread; notifBadge.style.display = unread>0 ? 'inline-block' : 'none'; }
updateNotificationBadge();

// ===== Contacts and chats setup =====
const contacts = [
  { id: 'ana', name: 'Ana 💬', avatar: 'https://i.pravatar.cc/150?img=47', personality: 'friendly' },
  { id: 'carlos', name: 'Carlos ⚽', avatar: 'https://i.pravatar.cc/150?img=3', personality: 'sport' },
  { id: 'bia', name: 'Bia 🎧', avatar: 'https://i.pravatar.cc/150?img=57', personality: 'music' },
  { id: 'bot', name: 'Bot Asistente 🤖', avatar: 'https://i.pravatar.cc/150?img=12', personality: 'neutral' }
];

// helper: get and set chat history per contact
function getHistory(contactId){ return JSON.parse(localStorage.getItem('chat_'+contactId)) || []; }
function saveHistory(contactId, history){ localStorage.setItem('chat_'+contactId, JSON.stringify(history)); }

// ===== Load Sections =====
function loadSection(section){
  switch(section){
    case 'welcome':
      mainContent.innerHTML = `
        <h2>Bienvenido a Maxxenger</h2>
        <p>Selecciona una opción del menú para comenzar.</p>
      `;
      break;
    case 'profile':
      mainContent.innerHTML = `
        <h2>Perfil Personalizable</h2>
        <form id="profile-form">
          <label>Nombre para mostrar:</label><br/>
          <input type="text" id="display-name" placeholder="Nuevo nombre" /><br/><br/>
          <label>Cambiar foto de perfil:</label><br/>
          <input type="file" id="photo-input" accept="image/*"/><br/><br/>
          <button type="submit">Guardar</button>
        </form>
        <div id="profile-msg"></div>
      `;
      const profileForm = document.getElementById('profile-form');
      const photoInput = document.getElementById('photo-input');
      const profileMsg = document.getElementById('profile-msg');
      profileForm.addEventListener('submit', e=>{
        e.preventDefault();
        const newName = document.getElementById('display-name').value.trim();
        if(newName){ profileName.textContent = newName; profileMsg.textContent='Nombre actualizado correctamente.'; profileMsg.style.color='green'; }
        else{ profileMsg.textContent='Por favor ingresa un nombre válido.'; profileMsg.style.color='red'; }
      });
      photoInput.addEventListener('change', e=>{
        const file = e.target.files[0];
        if(file){
          const reader = new FileReader();
          reader.onload = ()=>{ sidebarAvatar.src = reader.result; localStorage.setItem('maxx_avatar', reader.result); };
          reader.readAsDataURL(file);
        }
      });
      break;
    case 'notifications':
      renderNotifications();
      break;
    case 'interaction':
      renderChatList();
      break;
    default:
      mainContent.innerHTML = '<p>Sección no encontrada.</p>';
  }
}

// ===== Notifications UI =====
function renderNotifications(){
  mainContent.innerHTML = `
    <h2>Notificaciones</h2>
    <ul class="notifications-list" id="notifications-list"></ul>
    <button id="clear-read-btn" style="margin-top:10px;">🗑️ Eliminar leídas</button>
  `;
  const list = document.getElementById('notifications-list');
  const clearBtn = document.getElementById('clear-read-btn');
  if(notifications.length===0){ list.innerHTML='<p>No tienes notificaciones.</p>'; return; }
  list.innerHTML = notifications.map(n => `
    <li class="notification-item ${n.read?'':'unread'}" data-id="${n.id}">
      <span>${n.text}</span>
      <div class="notification-actions">
        <button class="mark-btn" title="Marcar como leída"><i class="fas fa-check"></i></button>
        <button class="delete-btn" title="Eliminar"><i class="fas fa-trash"></i></button>
      </div>
    </li>
  `).join('');
  list.querySelectorAll('.notification-item').forEach(item=>{
    const id = parseInt(item.dataset.id);
    item.querySelector('.mark-btn').addEventListener('click', ()=>{ markAsRead(id); });
    item.querySelector('.delete-btn').addEventListener('click', ()=>{ deleteNotification(id); });
    item.addEventListener('click', (e)=>{ if(!e.target.closest('button')) markAsRead(id); });
  });
  clearBtn.addEventListener('click', clearRead);
}

function markAsRead(id){
  const n = notifications.find(x=>x.id===id);
  if(n && !n.read){ n.read=true; saveNotifications(); renderNotifications(); updateNotificationBadge(); }
}
function deleteNotification(id){
  notifications = notifications.filter(x=>x.id!==id); saveNotifications(); renderNotifications(); updateNotificationBadge();
}
function clearRead(){ notifications = notifications.filter(x=>!x.read); saveNotifications(); renderNotifications(); updateNotificationBadge(); }
function saveNotifications(){ localStorage.setItem('maxxNotifications', JSON.stringify(notifications)); }

// ===== Chats UI =====
function renderChatList(){
  mainContent.innerHTML = `
    <h2>Chats</h2>
    <div class="chat-list" id="chat-list"></div>
  `;
  const list = document.getElementById('chat-list');
  list.innerHTML = contacts.map(c => `
    <div class="chat-contact" data-id="${c.id}">
      <img src="${c.avatar}" alt="${c.name}">
      <div>
        <strong>${c.name}</strong><br/>
        <small id="preview-${c.id}" class="preview-text">${getLastPreview(c.id)}</small>
      </div>
    </div>
  `).join('');
  document.querySelectorAll('.chat-contact').forEach(el=> el.addEventListener('click', ()=> openChat(el.getAttribute('data-id')) ));
}

// helper to get preview text
function getLastPreview(id){
  const h = getHistory(id); return h.length? (h[h.length-1].sender==='user'? 'Tú: ' + truncate(h[h.length-1].text, 30) : truncate(h[h.length-1].text,30)) : 'Sin mensajes aún.';
}
function truncate(s,n){ return s.length>n? s.slice(0,n-1)+'…': s; }

function openChat(contactId){
  const contact = contacts.find(c=>c.id===contactId);
  let history = getHistory(contactId);
  mainContent.innerHTML = `
    <button class="chat-back-btn" id="back-btn"><i class="fas fa-arrow-left"></i> Volver</button>
    <h2>${contact.name}</h2>
    <div class="chat-container">
      <div class="chat-messages" id="chat-messages"></div>
      <div class="chat-input">
        <input type="text" id="chat-input" placeholder="Escribe un mensaje..." />
        <button id="send-btn"><i class="fas fa-paper-plane"></i></button>
      </div>
    </div>
  `;
  document.getElementById('back-btn').addEventListener('click', renderChatList);
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');

  function renderMessages(){
    chatMessages.innerHTML = history.map(m => `<div class="message ${m.sender==='user'?'user-message':'bot-message'}">${m.text}</div>`).join('');
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  function addMessage(text, sender='user'){
    history.push({text, sender, t: Date.now()});
    saveHistory(contactId, history);
    renderMessages();
    updatePreview(contactId);
  }
  function botReply(userText){
    let reply='';
    if(contact.personality==='friendly'){ const arr=['¡Qué bien! 😊','Jajaja me encanta.','Cuéntame más :)','Eso suena genial.']; reply = arr[Math.floor(Math.random()*arr.length)]; }
    else if(contact.personality==='sport'){ const arr=['¡Golazo! ⚽','¿Viste el último partido?','Hay que juntarse a jugar.']; reply = arr[Math.floor(Math.random()*arr.length)]; }
    else if(contact.personality==='music'){ const arr=['Esa canción está top 🎧','¿Me mandas el link?','La playlist está genial.']; reply = arr[Math.floor(Math.random()*arr.length)]; }
    else { const arr=['Procesando...','Entendido.','¿Quieres que te ayude con eso?']; reply = arr[Math.floor(Math.random()*arr.length)]; }
    setTimeout(()=>{ addMessage(reply,'bot'); notifyFromContact(contactId, reply); }, 800 + Math.random()*800);
  }

  sendBtn.addEventListener('click', ()=>{
    const text = chatInput.value.trim();
    if(text){ addMessage(text,'user'); sendSound.play(); chatInput.value=''; botReply(text); }
  });
  chatInput.addEventListener('keypress', e=>{ if(e.key==='Enter'){ e.preventDefault(); sendBtn.click(); } });

  renderMessages();
}

// update the preview for contact in list
function updatePreview(contactId){ const el = document.getElementById('preview-'+contactId); if(el) el.textContent = getLastPreview(contactId); }

// notify and add notification entry when contact sends message
function notifyFromContact(contactId, text){
  const contact = contacts.find(c=>c.id===contactId);
  // create notification
  const nid = Date.now();
  const notifText = `${contact.name.split(' ')[0]}: ${truncate(text, 50)}`;
  notifications.unshift({id:nid, text:notifText, read:false});
  saveNotifications(); updateNotificationBadge();
  notifySound.play();
  // update chat preview where appropriate
  updatePreview(contactId);
}

// ==== Auto message generator: every 20-40s a random contact sends a message (only if logged in) ====
let autoMsgInterval = null;
function startAutoMessages(){
  if(autoMsgInterval) clearInterval(autoMsgInterval);
  autoMsgInterval = setInterval(()=>{
    // pick random contact (not the bot itself usually)
    const c = contacts[Math.floor(Math.random()*contacts.length)];
    const msgs = {
      friendly: ['Hola! ¿cómo estás?','¿Qué haces hoy?','Te tengo una noticia.'],
      sport: ['¿Viste el partido?','Entreno a las 6.','El equipo mejoró mucho.'],
      music: ['Te pasé una canción.','¿Has escuchado este artista?','Playlist nueva.'],
      neutral: ['Recordatorio: actualiza tu app.','Confirmado.','Mensaje automático.']
    };
    const arr = msgs[c.personality] || msgs['neutral'];
    const text = arr[Math.floor(Math.random()*arr.length)];
    // push to history
    let h = getHistory(c.id); h.push({text, sender:'bot', t: Date.now()}); saveHistory(c.id,h);
    // notification
    notifications.unshift({id: Date.now(), text: `${c.name.split(' ')[0]}: ${truncate(text,50)}`, read:false});
    saveNotifications(); updateNotificationBadge();
    // play sound
    notifySound.play();
    // if currently viewing chat with that contact, refresh messages
    const chatMessages = document.getElementById('chat-messages');
    if(chatMessages){ const currentTitle = document.querySelector('main .content h2') || document.querySelector('#main-content h2'); /* ignore */ }
    // update previews if chat list visible
    const previewEl = document.getElementById('preview-'+c.id); if(previewEl) previewEl.textContent = getLastPreview(c.id);
  }, 20000 + Math.random()*20000);
}

// ==== Utilities ====
navLinks.forEach(link => { link.addEventListener('click', e=>{ e.preventDefault(); const section = link.getAttribute('data-section'); loadSection(section); }); });
function getHistory(contactId){ return JSON.parse(localStorage.getItem('chat_'+contactId)) || []; }
function saveHistory(contactId, history){ localStorage.setItem('chat_'+contactId, JSON.stringify(history)); }
function truncate(s,n){ return s.length>n? s.slice(0,n-1)+'…': s; }

// Start auto messages when user logs in (we'll start it after successful login)
(function attachAutoStart(){
  const originalHandleLogin = handleLogin;
  window.handleLogin = function(username){ originalHandleLogin(username); startAutoMessages(); };
})();

// If a previous session had login state (optional) - do not auto-login to respect privacy
// Initialize update badge
updateNotificationBadge();
