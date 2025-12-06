// --- CONFIGURACIÓN DE DATOS GLOBALES ---

const TELEGRAM_LINK = "https://t.me/+eQfH-U3g6hlkODk5"; // <-- ¡REEMPLAZA ESTO CON TU ENLACE!

// Mapeo de País a Código de Moneda y Símbolo
const CURRENCY_MAP = {
    'COLOMBIA': { code: 'COP', symbol: 'COL$ ' },
    'MEXICO': { code: 'MXN', symbol: 'MX$ ' },
    'ARGENTINA': { code: 'ARS', symbol: 'AR$ ' },
    'ESPAÑA': { code: 'EUR', symbol: '€' },
    'PERU': { code: 'PEN', symbol: 'S/' },
    'CHILE': { code: 'CLP', symbol: 'CLP$ ' },
    'EEUU': { code: 'USD', symbol: 'US$' },
    'HONDURAS': { code: 'HNL', symbol: 'L' },
    'EL SALVADOR': { code: 'USD', symbol: 'US$' },
    'ECUADOR': { code: 'USD', symbol: 'US$' },
    'VENEZUELA': { code: 'USD', symbol: 'US$' },
    'GUATEMALA': { code: 'GTQ', symbol: 'Q' },
    'COSTA RICA': { code: 'CRC', symbol: '₡' },
    'PANAMA': { code: 'USD', symbol: 'US$' },
    'REPUBLICA DOMINICANA': { code: 'DOP', symbol: 'RD$' },
    // Moneda por defecto si el país no está en la lista
    'DEFAULT': { code: 'USD', symbol: 'US$' }
};

// Más de 30 Bancos de Alto Nivel Globales y Locales
const banks = [
    // 🇨🇴 Colombia (5)
    { name: "Bancolombia", img: "images/Logo Bancolombia.png" },
    { name: "Davivienda (Colombia)", img: "images/Logo Davivienda.png" },
    { name: "BBVA (Colombia)", img: "images/Logo BBVA C.png" },
    { name: "Banco de Bogotá", img: "images/Logo Banco Bogota.png" },
    { name: "Nequi (Colombia)", img: "images/Logo Nequi.png" },

    // 🇲🇽 México (6)
    { name: "BBVA Bancomer (México)", img: "images/Logo BBVA MX.png" },
    { name: "Citibanamex", img: "images/Logo Banamex.png" },
    { name: "Santander (México)", img: "images/Logo Santander.png" },
    { name: "Banorte", img: "images/Logo Banorte.png" },
    { name: "OXXO Pay (México y CA)", img: "images/Logo Oxxo Pay.png" },
    { name: "Coppel (México)", img: "images/Logo Copel.png" },

    // 🇦🇷 Argentina (5)
    { name: "Banco Galicia", img: "images/Logo Banco Galicia.png" },
    { name: "Banco Nación", img: "images/Logo Banco Nacional.png" },
    { name: "Brubank (Argentina)", img: "images/Logo Brunbak.png" },
    { name: "Ualá (Argentina)", img: "Images/Logo Uala.png" },

    // 🇵🇪 🇨🇱 🇪🇸 🇨🇦 (4)
    { name: "BCP (Perú)", img: "images/Logo BCP.png" },
    { name: "Banco de Chile", img: "images//Logo Banco de Chile.png" },
    { name: "Banco Santander (España)", img: "images/Logo Banco Santander.png" },
    { name: "CaixaBank (España)", img: "images/Logo Caixa Bank.png" },

    // 🌎 Billeteras y Globales (9)
    { name: "PayPal", img: "images/Pay Pal.png" },
    { name: "Tigo Money / Cualquier Pais", img: "images/Logo Tigo money.png" },
    { name: "Western Union (Global)", img: "images/Logo Wester Union.png" },
    { name: "BAC Credomatic ", img: "images/Logo Bac.png" },
    { name: "Ficohsa (CA)", img: "images/Ficosha.png" },
    { name: "Claro Pay ( Cualquier Pais)", img: "images/Logo Claro pay.png" },
    { name: "Banco Atlantida)", img: "images/Atlantida.png" },
    { name: "Bitcoin / USDT (Cripto)", img: "images/Binjcoit.png" },
    { name: "Banco Central (Cualquier País)", img: "images/Banco central.png" }
];

const products = [
    { name: "PlayStation 5", price: 400, img: "images/Play %.jpg" },
    { name: "iPhone 17 Pro", price: 1100, img: "images/Ihpone 17.jpg" },
    { name: "Amazon Card $100", price: 100, img: "images/Amazon.jpg" },
    { name: "MacBook Air", price: 900, img: "images/Mac pro.jpg" },
    { name: "Perfume Chanel", price: 100, img: "images/Chanel.webp" },
    { name: "AirPods Max", price: 25, img: "images/Aird.jpg" }
];

// --- ESTADO DEL SISTEMA Y FUNCIÓN DE PERSISTENCIA ---
let currentUser = null;
let users = [];
let historyLog = [];
let chatLog = [];
let pendingTransactions = [];
let selectedUserIndex = -1;
let currentAdminViewedUser = null;
let currentAdminChatUser = null;
let timerInterval = null;
let selectedWithdrawalBank = null;
let selectedRedeemProduct = null;

function loadData() {
    try {
        users = JSON.parse(localStorage.getItem('users')) || [];
        historyLog = JSON.parse(localStorage.getItem('historyLog')) || [];
        chatLog = JSON.parse(localStorage.getItem('chatLog')) || [];
        pendingTransactions = JSON.parse(localStorage.getItem('pendingTransactions')) || [];
    } catch(e) {
        console.error("Error al cargar datos de localStorage:", e);
        users = [];
        historyLog = [];
        chatLog = [];
        pendingTransactions = [];
    }
}

function saveData() {
    try {
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('historyLog', JSON.stringify(historyLog));
        localStorage.setItem('chatLog', JSON.stringify(chatLog));
        localStorage.setItem('pendingTransactions', JSON.stringify(pendingTransactions));
    } catch(e) {
        console.error("Error al guardar datos en localStorage:", e);
    }
}

function saveSession(userId) {
    localStorage.setItem('lastUserID', userId);
}

// --- FUNCIÓN DE MONEDA ---
function getCurrency(countryName) {
    if (!countryName) return CURRENCY_MAP['DEFAULT'];
    const normalizedCountry = countryName.toUpperCase().trim();
    return CURRENCY_MAP[normalizedCountry] || CURRENCY_MAP['DEFAULT'];
}

function formatCurrency(amount, includeCode = false) {
    // Si no hay currentUser, usamos la moneda por defecto para mostrar
    const currency = currentUser ? getCurrency(currentUser.country) : CURRENCY_MAP['DEFAULT'];
    const symbol = currency.symbol;
    const code = includeCode ? currency.code : '';
    
    // Asegurar que amount sea un número
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount)) return '';

    const formattedAmount = numericAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    return `${code} ${symbol}${formattedAmount}`.trim();
}


// --- TELEGRAM ---

function setupTelegramBubble() {
    const bubble = document.getElementById('telegram-bubble');
    bubble.innerHTML = '<i class="fab fa-telegram-plane" style="font-size: 30px; color: white;"></i>';
}

function openTelegramGroup() {
    window.open(TELEGRAM_LINK, '_blank');
}

// ------------------------------------
// --- LOGIN Y REGISTRO (CORREGIDOS) ---
// ------------------------------------

document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault(); // Mantiene la página quieta, clave para móvil
    
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value.trim();
    loadData();

    // ADMIN LOGIN
    if (user === "DeckAdmin" && pass === "0990") {
        saveSession('DeckAdmin');
        loadAdminDashboard();
        return;
    }

    // USER LOGIN
    const foundUser = users.find(u => (u.user === user || u.email === user) && u.pass === pass);
    
    if (foundUser) {
        if(foundUser.status === 'pending') {
            alert("Tu cuenta está en revisión. Un administrador la aprobará pronto.");
            return;
        }
        if(foundUser.isBanned) {
            alert("TU CUENTA ESTÁ BLOQUEADA TEMPORALMENTE.");
            return;
        }
        currentUser = foundUser;
        saveSession(foundUser.id);
        loadUserDashboard();
    } else {
        alert("Usuario o contraseña incorrectos.");
    }
});

document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault(); // Mantiene la página quieta, clave para móvil
    
    const userCode = generateUniqueCode();
    const countryInput = document.getElementById('reg-country').value.trim();
    const currency = getCurrency(countryInput);
    
    // Validación simple de campos
    const pass = document.getElementById('reg-pass').value;
    if (pass.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres.");
        return;
    }

    const newUser = {
        id: userCode,
        name: document.getElementById('reg-name').value,
        user: document.getElementById('reg-user').value,
        email: document.getElementById('reg-email').value,
        pass: pass,
        country: countryInput,
        balance: 0.00,
        currencyCode: currency.code,
        isBanned: false,
        status: 'pending',
        profilePic: "https://via.placeholder.com/150?text=Profile",
        phone: "",
        age: "",
        bankName: document.getElementById('reg-bank-name').value,
        bankAccount: document.getElementById('reg-bank-acc').value
    };

    if (users.some(u => u.user === newUser.user || u.email === newUser.email)) {
        alert("El usuario o correo ya está registrado.");
        return;
    }

    users.push(newUser);
    saveData();
    alert(`¡Cuenta Solicitada! Tu código único es: ${userCode}. Espera la aprobación del Administrador. Tu moneda local es ${currency.code}.`);
    toggleAuth('login');
});

function toggleAuth(view) {
    document.getElementById('login-form').reset();
    document.getElementById('register-form').reset();

    if(view === 'register') {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
    } else {
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('register-form').classList.add('hidden');
    }
}

function generateUniqueCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// --- MANEJO DE IMÁGENES (Profile Picture) ---

document.getElementById('image-loader').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            if (!currentUser) return;

            const base64Image = e.target.result;
            
            currentUser.profilePic = base64Image;
            updateUserInDB();
            updateUI();
            alert("Imagen de perfil actualizada con éxito.");
        };
        reader.readAsDataURL(file);
    }
});

function triggerImageUpload() {
    document.getElementById('image-loader').click();
}


// --- DASHBOARD USUARIO ---
function loadUserDashboard() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('user-dashboard').classList.remove('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
    
    setupTelegramBubble();
    updateUI();
    renderBanks();
    renderShop();
    renderHistory();
    checkTimers();
    // Intenta encontrar el primer botón de navegación, si existe, para activar el perfil
    const firstNavButton = document.querySelector('#user-dashboard .nav-menu button:first-child');
    if (firstNavButton) {
        // Asegúrate de pasar el elemento para que la clase 'active' se aplique.
        switchTab('tab-profile', firstNavButton);
    }
}

function updateUI() {
    if (!currentUser) return;

    document.getElementById('top-profile-pic').src = currentUser.profilePic;
    document.getElementById('top-username').innerText = currentUser.user;
    document.getElementById('top-greeting').innerText = `Bienvenido, ${currentUser.user}!`;
    document.getElementById('user-code-display').innerText = `ID: ${currentUser.id}`;
    document.getElementById('user-balance').innerText = formatCurrency(currentUser.balance, true);
    
    // Perfil
    document.getElementById('profile-pic-lg').src = currentUser.profilePic;
    document.getElementById('profile-code').value = currentUser.id;
    document.getElementById('p-name').value = currentUser.name;
    document.getElementById('p-user').value = currentUser.user;
    document.getElementById('p-email').value = currentUser.email;
    document.getElementById('p-age').value = currentUser.age;
    document.getElementById('p-phone').value = currentUser.phone;
    document.getElementById('p-bank-name').value = currentUser.bankName || '';
    document.getElementById('p-bank-acc').value = currentUser.bankAccount || '';
}

function saveProfile() {
    if (!currentUser) return;
    
    currentUser.name = document.getElementById('p-name').value;
    currentUser.email = document.getElementById('p-email').value;
    currentUser.age = document.getElementById('p-age').value;
    currentUser.phone = document.getElementById('p-phone').value;
    currentUser.bankName = document.getElementById('p-bank-name').value;
    currentUser.bankAccount = document.getElementById('p-bank-acc').value;
    
    updateUserInDB();
    updateUI();
    alert("Perfil actualizado con éxito!");
}

function switchTab(tabId, element) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    document.querySelectorAll('#user-dashboard .nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.remove('hidden');
    element.classList.add('active');
    
    if (tabId === 'tab-chat') {
        renderUserChat();
    }
}

function updateUserInDB() {
    const index = users.findIndex(u => u.id === currentUser.id);
    if (index !== -1) {
        users[index] = currentUser;
        saveData();
    }
}

// --- FUNCIONES DE RETIRO Y TIENDA ---

function renderBanks() {
    const list = document.getElementById('bank-list');
    list.innerHTML = '';
    
    banks.forEach(bank => {
        list.innerHTML += `
            <div class="bank-card" onclick="openWithdrawModal('${bank.name.replace(/'/g, "\\'")}')">
                <img src="${bank.img}" alt="${bank.name}">
                <p>${bank.name}</p>
            </div>
        `;
    });
}

function openWithdrawModal(bankName) {
    if (!currentUser) return;

    selectedWithdrawalBank = bankName;

    document.getElementById('selected-bank-name').innerText = bankName;
    document.getElementById('w-name').value = currentUser.name || '';
    document.getElementById('w-phone').value = currentUser.phone || '';
    document.getElementById('w-amount').value = '';
    
    document.getElementById('w-bank-name-display').innerText = currentUser.bankName || 'N/A';
    document.getElementById('w-bank-acc-display').innerText = currentUser.bankAccount || 'N/A';
    
    document.querySelector('#withdraw-modal label[for="w-amount"]').innerText = `Monto a Retirar (USD)`;
    
    document.getElementById('withdraw-modal').classList.remove('hidden');
}


function processWithdrawal() {
    if (!currentUser || !selectedWithdrawalBank) return;
    
    const amountInput = document.getElementById('w-amount');
    const nameInput = document.getElementById('w-name');
    const phoneInput = document.getElementById('w-phone');
    
    const amount = parseFloat(amountInput.value); // Monto en USD
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    
    if (isNaN(amount) || amount <= 0) {
        alert("Ingrese un monto válido.");
        return;
    }
    if (!name || !phone) {
        alert("Por favor, completa tu Nombre y WhatsApp/Teléfono de contacto.");
        return;
    }
    if (!currentUser.bankName || !currentUser.bankAccount) {
        alert("Error: Debes tener un Nombre de Banco y Número de Cuenta registrado en tu Perfil para hacer retiros.");
        return;
    }

    if (amount > currentUser.balance) {
        alert(`Saldo insuficiente. Tu saldo es ${formatCurrency(currentUser.balance, true)}.`);
        return;
    }
    
    const displayAmount = formatCurrency(amount, true);
    
    if(confirm(`¿Deseas solicitar el retiro de ${displayAmount} a ${selectedWithdrawalBank}? Este monto será descontado al ser aprobado por el administrador.`)) {
        
        // **NUEVA LÓGICA:** CREAR SOLICITUD PENDIENTE
        pendingTransactions.push({
            id: Date.now(),
            userId: currentUser.id,
            type: 'Retiro',
            amount: amount, // Monto en USD
            bankName: selectedWithdrawalBank,
            userContact: phone,
            userAccount: currentUser.bankAccount,
            userName: currentUser.name,
            date: new Date().toLocaleString(),
            status: 'pending'
        });
        
        saveData(); // Guardar la solicitud
        
        // Se mantiene el timer para evitar múltiples solicitudes
        currentUser.withdrawalTimer = Date.now() + (24 * 60 * 60 * 1000);
        updateUserInDB();
        
        addToHistory(`Retiro SOLICITADO: ${displayAmount} a ${selectedWithdrawalBank}. Pendiente de aprobación.`);

        updateUI();
        closeModal('withdraw-modal');
        checkTimers();
        alert(`Retiro de ${displayAmount} solicitado y enviado al administrador para aprobación. Revisa tu historial.`);
        selectedWithdrawalBank = null;
    }
}

function renderShop() {
    const list = document.getElementById('products-container');
    list.innerHTML = '';
    
    products.forEach(p => {
        // Mostrar el precio con el formato de la moneda local, asumiendo que el precio base es USD
        const displayPrice = formatCurrency(p.price, true);
        
        list.innerHTML += `
            <div class="product-card" data-product-name="${p.name.replace(/'/g, "\\'")}">
                <h4>${p.name}</h4>
                <p style="color:var(--highlight-color); font-weight:bold;">${displayPrice}</p>
                <button class="btn-main" onclick="openRedeemModal('${p.name.replace(/'/g, "\\'")}', ${p.price})">Canjear</button>
            </div>
        `;
    });
}

function openRedeemModal(name, price) {
    if (!currentUser) return;

    const product = products.find(p => p.name === name);
    if (!product) return;

    selectedRedeemProduct = product;
    const displayPrice = formatCurrency(price, true);

    document.getElementById('redeem-product-title').innerText = `Canjear ${name}`;
    document.getElementById('redeem-product-name').innerText = name;
    document.getElementById('redeem-product-price').innerText = displayPrice;
    
    document.getElementById('r-name').value = currentUser.name || '';
    document.getElementById('r-email').value = currentUser.email || '';
    document.getElementById('r-phone').value = currentUser.phone || '';

    document.getElementById('redeem-modal').classList.remove('hidden');
}

function confirmRedeem() {
    if (!currentUser || !selectedRedeemProduct) return;
    
    const name = document.getElementById('r-name').value.trim();
    const email = document.getElementById('r-email').value.trim();
    const phone = document.getElementById('r-phone').value.trim();
    const price = selectedRedeemProduct.price; // El precio base es en USD
    const displayPrice = formatCurrency(price, true);

    if (!name || !email || !phone) {
        alert("Por favor, completa todos los campos de contacto.");
        return;
    }
    
    if (price > currentUser.balance) {
        alert(`Saldo insuficiente. Necesitas ${displayPrice}. Tu saldo es ${formatCurrency(currentUser.balance, true)}.`);
        return;
    }

    if(confirm(`¿Deseas confirmar el canje de ${selectedRedeemProduct.name} por ${displayPrice}? Este monto será descontado al ser aprobado por el administrador.`)) {
        
        // **NUEVA LÓGICA:** CREAR SOLICITUD PENDIENTE
        pendingTransactions.push({
            id: Date.now(),
            userId: currentUser.id,
            type: 'Canje',
            amount: price, // Costo en USD
            productName: selectedRedeemProduct.name,
            userContact: phone,
            userEmail: email,
            userName: name,
            date: new Date().toLocaleString(),
            status: 'pending'
        });
        
        saveData(); // Guardar la solicitud
        
        // Se mantiene el timer para evitar múltiples solicitudes
        currentUser.shopTimer = Date.now() + (48 * 60 * 60 * 1000);
        updateUserInDB();
        
        addToHistory(`Canje SOLICITADO: ${selectedRedeemProduct.name} (${displayPrice}). Pendiente de aprobación.`);
        
        updateUI();
        closeModal('redeem-modal');
        checkTimers();
        alert(`¡Canje de ${selectedRedeemProduct.name} solicitado y enviado al administrador para aprobación!`);
        selectedRedeemProduct = null;
    }
}

// --- TIMER, HISTORIAL Y CHAT DE USUARIO ---

function updateCountdown() {
    const now = Date.now();
    
    const bankMsg = document.getElementById('timer-msg-bank');
    let bankTimerActive = false;
    if (currentUser && currentUser.withdrawalTimer && currentUser.withdrawalTimer > now) {
        bankTimerActive = true;
        bankMsg.classList.remove('hidden');
        const timeLeft = currentUser.withdrawalTimer - now;
        const h = Math.floor(timeLeft / (1000 * 60 * 60));
        const m = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((timeLeft % (1000 * 60)) / 1000);
        bankMsg.innerHTML = `<i class="fas fa-clock"></i> **Retiro en Proceso**. Tiempo restante: ${h}h ${m}m ${s}s`;
    } else if (currentUser && currentUser.withdrawalTimer && currentUser.withdrawalTimer <= now) {
        delete currentUser.withdrawalTimer;
        updateUserInDB();
    }
    
    const shopMsg = document.getElementById('timer-msg-shop');
    let shopTimerActive = false;
    if (currentUser && currentUser.shopTimer && currentUser.shopTimer > now) {
        shopTimerActive = true;
        shopMsg.classList.remove('hidden');
        const timeLeft = currentUser.shopTimer - now;
        const h = Math.floor(timeLeft / (1000 * 60 * 60));
        const m = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((timeLeft % (1000 * 60)) / 1000);
        shopMsg.innerHTML = `<i class="fas fa-box-open"></i> **Canje en Proceso**. Tiempo restante: ${h}h ${m}m ${s}s`;
    } else if (currentUser && currentUser.shopTimer && currentUser.shopTimer <= now) {
        delete currentUser.shopTimer;
        updateUserInDB();
    }
    
    if (!bankTimerActive) bankMsg.classList.add('hidden');
    if (!shopTimerActive) shopMsg.classList.add('hidden');

    if (!bankTimerActive && !shopTimerActive) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function checkTimers() {
    if (timerInterval) clearInterval(timerInterval);
    if (currentUser && (currentUser.withdrawalTimer || currentUser.shopTimer)) {
        timerInterval = setInterval(updateCountdown, 1000);
        updateCountdown();
    }
}

function addToHistory(desc) {
    if (!currentUser) return;
    historyLog.push({
        userId: currentUser.id,
        desc: desc,
        date: new Date().toLocaleString()
    });
    saveData();
    renderHistory();
}

function renderHistory() {
    if (!currentUser) return;
    const list = document.getElementById('history-list');
    list.innerHTML = '';
    
    const userHistory = historyLog.filter(log => log.userId === currentUser.id).reverse();
    
    if (userHistory.length === 0) {
        list.innerHTML = '<li style="text-align:center; color:var(--secondary-text); border-left: none; padding:15px;">No hay movimientos recientes.</li>';
        return;
    }
    
    userHistory.forEach(log => {
        list.innerHTML += `
            <li>
                <div class="history-item">
                    <span>${log.desc}</span>
                    <small>${log.date}</small>
                </div>
            </li>
        `;
    });
}

function renderUserChat() {
    if (!currentUser) return;
    const chatWindow = document.getElementById('chat-window');
    chatWindow.innerHTML = '';
    
    const userChat = chatLog.filter(msg => msg.userId === currentUser.id);
    
    userChat.forEach(msg => {
        const msgDiv = document.createElement('div');
        msgDiv.className = msg.sender === 'user' ? 'chat-message user-message' : 'chat-message admin-message';
        
        msgDiv.innerHTML = `<p>${msg.text}</p><small>${new Date(msg.timestamp).toLocaleTimeString()}</small>`;
        chatWindow.appendChild(msgDiv);
    });
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendMessage() {
    if (!currentUser) return;
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    
    if (text === '') return;
    
    chatLog.push({
        userId: currentUser.id,
        sender: 'user',
        text: text,
        timestamp: Date.now()
    });
    saveData();
    renderUserChat();
    input.value = '';
}
// --- FIN FUNCIONES DE USUARIO ---


// 🚀 --- ADMIN DASHBOARD --- 🚀

function updateAdminStats() {
    loadData();
    
    const activeUsers = users.filter(u => u.status === 'active' && !u.isBanned);
    const totalFunds = activeUsers.reduce((sum, u) => sum + u.balance, 0);
    const pendingCount = users.filter(u => u.status === 'pending').length;
    const pendingTxCount = pendingTransactions.filter(t => t.status === 'pending').length;
    
    document.getElementById('total-users').innerText = users.length;
    document.getElementById('pending-users-count').innerText = pendingCount;
    // Los fondos totales se muestran en USD, la moneda base del sistema
    document.getElementById('total-funds').innerText = "$" + totalFunds.toFixed(2);
    
    // Actualizar conteo de transacciones pendientes en el botón del menú
    document.getElementById('pending-tx-count').innerText = pendingTxCount;
    const txTab = document.getElementById('tab-transactions');
    if(txTab) {
        txTab.innerHTML = `<i class="fas fa-exchange-alt"></i> Transacciones (${pendingTxCount})`;
    }
}

function loadAdminDashboard() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('user-dashboard').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.remove('hidden');
    updateAdminStats();
    adminTab('users');
}

function renderAdminUsers(filterText = '') {
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';

    filterText = filterText.toLowerCase();
    loadData();
    updateAdminStats();

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color: var(--highlight-color);">No hay usuarios registrados.</td></tr>';
        return;
    }
    
    const filteredUsers = users.filter(u =>
        (u.user && u.user.toLowerCase().includes(filterText)) ||
        (u.id && u.id.includes(filterText)) ||
        (u.name && u.name.toLowerCase().includes(filterText))
    );
    
    if (filteredUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No se encontraron usuarios que coincidan con la búsqueda.</td></tr>';
        return;
    }

    filteredUsers.forEach((u) => {
        
        const userIndexInGlobalArray = users.findIndex(user => user.id === u.id);

        let statusText = 'Activo';
        let rowClass = '';
        if (u.status === 'pending') {
            statusText = 'PENDIENTE';
            rowClass = 'status-pending';
        } else if (u.isBanned) {
            statusText = 'BLOQUEADO';
            rowClass = 'status-banned';
        }
        
        const userCurrencyDisplay = getCurrency(u.country).code;

        const tr = document.createElement('tr');
        tr.className = rowClass;
        
        tr.innerHTML = `
            <td><strong>${u.user}</strong><br><small>${u.country} (${userCurrencyDisplay})</small></td>
            <td>${u.id}</td>
            <td style="color:var(--highlight-color); font-weight:bold;">$${u.balance.toFixed(2)} USD</td>
            <td>${statusText}</td>
            <td>
                <button class="btn-secondary btn-action" onclick="viewUserDetails(${userIndexInGlobalArray})"><i class="fas fa-eye"></i> Detalles</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function adminTab(tabName) {
    document.getElementById('admin-users-view').classList.add('hidden');
    document.getElementById('admin-chat-view').classList.add('hidden');
    document.getElementById('admin-transactions-view').classList.add('hidden');
    
    document.querySelectorAll('#admin-dashboard .nav-btn').forEach(btn => btn.classList.remove('active'));

    if(tabName === 'users') {
        document.getElementById('admin-users-view').classList.remove('hidden');
        document.getElementById('tab-users').classList.add('active');
        updateAdminStats();
        renderAdminUsers();
    } else if (tabName === 'chat') {
        document.getElementById('admin-chat-view').classList.remove('hidden');
        document.getElementById('tab-chat').classList.add('active');
        renderAdminChatList();
    } else if (tabName === 'transactions') {
        document.getElementById('admin-transactions-view').classList.remove('hidden');
        document.getElementById('tab-transactions').classList.add('active');
        renderAdminTransactions();
    }
}

// *** FUNCIÓN ACTUALIZADA ***
function viewUserDetails(index) {
    if(index < 0 || index >= users.length) return alert("Error: Índice de usuario no válido.");

    currentAdminViewedUser = users[index];
    selectedUserIndex = index;
    
    const detailsDiv = document.getElementById('admin-details-content');
    const userCurrency = getCurrency(currentAdminViewedUser.country);
    
    let statusText = currentAdminViewedUser.status === 'pending' ? '<span style="color:var(--warning)">PENDIENTE DE APROBACIÓN</span>' :
                    (currentAdminViewedUser.isBanned ? '<span style="color:var(--danger)">BLOQUEADO</span>' : '<span style="color:var(--success)">Activo</span>');

    document.getElementById('admin-detail-username').innerText = `Detalles de ${currentAdminViewedUser.user}`;

    detailsDiv.innerHTML = `
        <div style="text-align:center;"><img src="${currentAdminViewedUser.profilePic}" width="80" style="border-radius:50%; border: 3px solid ${currentAdminViewedUser.isBanned ? 'var(--danger)' : 'var(--success)'};"></div>
        <h4>${currentAdminViewedUser.name} (${currentAdminViewedUser.user})</h4>
        <div style="font-size:0.95rem;">
            <div><strong>ID Único:</strong> ${currentAdminViewedUser.id}</div>
            <div><strong>Saldo Actual:</strong> <span style="color:var(--highlight-color); font-size:1.1em;">$${currentAdminViewedUser.balance.toFixed(2)} USD</span></div>
            <div><strong>Moneda Local:</strong> ${userCurrency.code} (${currentAdminViewedUser.country})</div>
            <div><strong>Estado de Cuenta:</strong> ${statusText}</div>
            <div><strong>País:</strong> ${currentAdminViewedUser.country} (${currentAdminViewedUser.age || 'N/A'} años)</div>
            <div><strong>Correo:</strong> ${currentAdminViewedUser.email}</div>
            <div><strong>Teléfono (WhatsApp):</strong> ${currentAdminViewedUser.phone || 'N/A'}</div>
            <div style="margin-top: 10px; border-top: 1px dashed #ccc; padding-top: 10px;">
                <strong>Banco:</strong> ${currentAdminViewedUser.bankName || 'No Asignado'}<br>
                <strong>Cta. Bancaria:</strong> ${currentAdminViewedUser.bankAccount || 'No Asignada'}
            </div>
        </div>
    `;
    
    const approveBtn = document.getElementById('admin-btn-approve');
    const deleteBtn = document.getElementById('admin-btn-delete');
    const banBtn = document.getElementById('admin-btn-ban');
    const sendBtn = document.getElementById('admin-btn-send'); // Ahora "Ajustar Saldo"

    // Siempre mostramos el botón de Ajustar Saldo y Eliminar
    sendBtn.classList.remove('hidden');
    deleteBtn.classList.remove('hidden');

    if (currentAdminViewedUser.status === 'pending') {
        // PENDIENTE: Muestra Aceptar
        approveBtn.classList.remove('hidden');
        banBtn.classList.add('hidden'); // Ocultar Bloquear
        deleteBtn.innerHTML = '<i class="fas fa-user-times"></i> RECHAZAR y Eliminar';
    } else {
        // ACTIVO / BLOQUEADO: Muestra Bloquear
        approveBtn.classList.add('hidden');
        banBtn.classList.remove('hidden');
        deleteBtn.innerHTML = '<i class="fas fa-user-times"></i> ELIMINAR Usuario';
        
        // Ajustar texto del botón Bloquear/Desbloquear
        banBtn.classList.remove('btn-success', 'btn-danger');
        if (currentAdminViewedUser.isBanned) {
            banBtn.classList.add('btn-success');
            banBtn.innerHTML = '<i class="fas fa-lock-open"></i> Desbloquear';
        } else {
            banBtn.classList.add('btn-danger');
            banBtn.innerHTML = '<i class="fas fa-lock"></i> Bloquear';
        }
    }

    document.getElementById('admin-details-modal').classList.remove('hidden');
}


function adminModifyBalanceFromDetails() {
    if (selectedUserIndex === -1 || !currentAdminViewedUser || users[selectedUserIndex].id !== currentAdminViewedUser.id) {
        return alert("Error de contexto. Por favor, cierre y reabra los detalles del usuario.");
    }
    
    if (users[selectedUserIndex].isBanned) {
        alert("No se puede modificar el saldo de una cuenta BLOQUEADA. Desbloquéela primero.");
        return;
    }

    const promptText = `Ingrese monto en USD a AJUSTAR (Ej: 100 para dar, -50 para quitar) para ${currentAdminViewedUser.user}:`;
    const amount = prompt(promptText);
    
    if(amount !== null && !isNaN(parseFloat(amount))) {
        const numericAmount = parseFloat(amount);
        
        users[selectedUserIndex].balance += numericAmount;
        
        saveData();
        
        const logAction = numericAmount >= 0 ? 'Puntos Enviados por Admin' : 'Puntos Retirados por Admin';
        historyLog.push({ userId: users[selectedUserIndex].id, desc: `${logAction}: $${Math.abs(numericAmount).toFixed(2)} USD`, date: new Date().toLocaleString() });
        saveData();
        
        renderAdminUsers();
        viewUserDetails(selectedUserIndex);
        updateAdminStats();
    } else if (amount !== null) {
        alert("Monto inválido. Ingrese solo números.");
    }
}

function adminApproveUserFromDetails() {
    if (selectedUserIndex === -1 || users[selectedUserIndex].id !== currentAdminViewedUser.id) return alert("Error de contexto.");
    
    // Asegurarse de que solo se pueda aprobar si está pendiente
    if (users[selectedUserIndex].status !== 'pending') {
        alert("Esta cuenta ya está activa o bloqueada. No se puede aprobar.");
        return;
    }
    
    if(confirm(`¿Deseas activar la cuenta de ${users[selectedUserIndex].user}?`)) {
        users[selectedUserIndex].status = 'active';
        users[selectedUserIndex].isBanned = false;
        saveData();
        renderAdminUsers();
        
        alert("Cuenta aprobada y activa.");
        
        viewUserDetails(selectedUserIndex);
    }
}

function adminBanUserFromDetails() {
    if (selectedUserIndex === -1 || !currentAdminViewedUser || users[selectedUserIndex].id !== currentAdminViewedUser.id) {
        return alert("Error de contexto.");
    }
    
    if (users[selectedUserIndex].status === 'pending') {
        alert("Primero debe aprobar la cuenta para gestionarla.");
        return;
    }
    
    users[selectedUserIndex].isBanned = !users[selectedUserIndex].isBanned;
    
    if (!users[selectedUserIndex].isBanned) {
        users[selectedUserIndex].status = 'active';
    } else {
        users[selectedUserIndex].status = 'banned';
    }
    
    saveData();
    renderAdminUsers();
    viewUserDetails(selectedUserIndex);
}

// *** NUEVA FUNCIÓN DE ELIMINACIÓN GENERAL ***
function adminDeleteUserConfirmation() {
    if (selectedUserIndex === -1 || !currentAdminViewedUser || users[selectedUserIndex].id !== currentAdminViewedUser.id) {
        return alert("Error de contexto. Por favor, cierre y reabra los detalles del usuario.");
    }
    
    const action = currentAdminViewedUser.status === 'pending' ? "RECHAZAR y ELIMINAR" : "ELIMINAR PERMANENTEMENTE";

    if(confirm(`¿Deseas ${action} la cuenta de ${users[selectedUserIndex].user} (ID: ${users[selectedUserIndex].id})? Esta acción es irreversible y borrará todos sus datos.`)) {
        
        // Eliminar también todos los logs relacionados
        const userIdToDelete = users[selectedUserIndex].id;
        historyLog = historyLog.filter(log => log.userId !== userIdToDelete);
        chatLog = chatLog.filter(log => log.userId !== userIdToDelete);
        pendingTransactions = pendingTransactions.filter(tx => tx.userId !== userIdToDelete);

        // Eliminar el usuario de la lista principal
        users.splice(selectedUserIndex, 1);
        saveData();
        renderAdminUsers();
        
        alert(`Cuenta de ${currentAdminViewedUser.user} ha sido ${action} del sistema.`);
        
        closeModal('admin-details-modal');
        updateAdminStats();
    }
}


// Lógica de Chat Admin
function renderAdminChatList() {
    const list = document.getElementById('admin-chat-list');
    list.innerHTML = '';
    
    // Obtener los IDs de los usuarios que han enviado un mensaje
    const userIds = [...new Set(chatLog.filter(msg => msg.sender === 'user').map(msg => msg.userId))];
    
    if (userIds.length === 0) {
        list.innerHTML = '<li style="padding:15px; text-align:center; color:var(--secondary-text); border-left: none;">No hay conversaciones iniciadas por usuarios.</li>';
        return;
    }

    userIds.forEach(id => {
        const user = users.find(u => u.id === id);
        if (user) {
            const li = document.createElement('li');
            li.innerHTML = `<strong>${user.user}</strong> (ID: ${user.id})`;
            li.onclick = () => openAdminChat(id);
            list.appendChild(li);
        }
    });
}

function openAdminChat(userId) {
    currentAdminChatUser = users.find(u => u.id === userId);
    if (!currentAdminChatUser) return;
    
    document.getElementById('admin-chat-title').innerText = `Chat con ${currentAdminChatUser.user}`;
    document.getElementById('admin-chat-modal').classList.remove('hidden');
    renderAdminChatMessages();
}

function renderAdminChatMessages() {
    const chatWindow = document.getElementById('admin-chat-window');
    chatWindow.innerHTML = '';
    
    if (!currentAdminChatUser) return;
    
    const userChat = chatLog.filter(msg => msg.userId === currentAdminChatUser.id);
    
    userChat.forEach(msg => {
        const msgDiv = document.createElement('div');
        msgDiv.className = msg.sender === 'user' ? 'chat-message user-message' : 'chat-message admin-message';
        
        msgDiv.innerHTML = `<p>${msg.text}</p><small>${new Date(msg.timestamp).toLocaleTimeString()}</small>`;
        chatWindow.appendChild(msgDiv);
    });
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendAdminMessage() {
    if (!currentAdminChatUser) return;
    const input = document.getElementById('admin-chat-input');
    const text = input.value.trim();
    
    if (text === '') return;
    
    chatLog.push({
        userId: currentAdminChatUser.id,
        sender: 'admin',
        text: text,
        timestamp: Date.now()
    });
    saveData();
    renderAdminChatMessages();
    input.value = '';
}

// --- FUNCIONES DE TRANSACCIONES DEL ADMINISTRADOR ---

function renderAdminTransactions() {
    loadData();
    const tbody = document.querySelector('#transactions-table tbody');
    tbody.innerHTML = '';
    
    const pending = pendingTransactions.filter(t => t.status === 'pending');
    
    document.getElementById('pending-tx-count').innerText = pending.length;
    const txTab = document.getElementById('tab-transactions');
    if(txTab) {
        txTab.innerHTML = `<i class="fas fa-exchange-alt"></i> Transacciones (${pending.length})`;
    }

    if (pending.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay transacciones pendientes de aprobación.</td></tr>';
        return;
    }
    
    pending.forEach((t) => {
        const user = users.find(u => u.id === t.userId);
        if (!user) return; // Si el usuario fue eliminado, ignorar o manejar error.

        const displayAmount = `$${t.amount.toFixed(2)} USD`;
        let detailHtml = '';

        if (t.type === 'Retiro') {
            detailHtml = `<strong>Banco:</strong> ${t.bankName}<br><strong>Cta:</strong> ${t.userAccount}<br><strong>Contacto:</strong> ${t.userContact}`;
        } else { // Canje
            detailHtml = `<strong>Producto:</strong> ${t.productName}<br><strong>Email:</strong> ${t.userEmail}<br><strong>Envío:</strong> ${t.userName} (${t.userContact})`;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${t.type}</strong><br><small>${user.user} (ID: ${user.id})</small></td>
            <td>${detailHtml}</td>
            <td style="color:var(--danger); font-weight:bold;">${displayAmount}</td>
            <td>${t.date}</td>
            <td>
                <button class="btn-success btn-action" onclick="approveTransaction(${t.id}, ${t.amount}, '${user.id}')"><i class="fas fa-check"></i> Aceptar</button>
                <button class="btn-danger btn-action" onclick="rejectTransaction(${t.id}, '${user.id}')" style="margin-left: 5px;"><i class="fas fa-times"></i> Rechazar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function approveTransaction(transactionId, amount, userId) {
    const txIndex = pendingTransactions.findIndex(t => t.id === transactionId);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (txIndex === -1 || userIndex === -1) {
        alert("Error: Transacción o Usuario no encontrado.");
        renderAdminTransactions();
        return;
    }
    
    const user = users[userIndex];
    const tx = pendingTransactions[txIndex];
    
    if (user.balance < amount) {
        alert(`¡ERROR! El usuario ${user.user} no tiene saldo suficiente ($${user.balance.toFixed(2)} USD) para cubrir esta transacción ($${amount.toFixed(2)} USD). Rechace la solicitud.`);
        return;
    }

    if (confirm(`¿Confirmas la APROBACIÓN de la transacción ${tx.type} por $${amount.toFixed(2)} USD para ${user.user}? Esto descontará el saldo.`)) {
        
        // 1. Descontar saldo del usuario
        user.balance -= amount;
        
        // 2. Agregar al historial del usuario
        const historyText = tx.type === 'Retiro'
            ? `Retiro APROBADO: -$${amount.toFixed(2)} USD a ${tx.bankName}.`
            : `Canje APROBADO: -$${amount.toFixed(2)} USD por ${tx.productName}.`;
            
        historyLog.push({ userId: user.id, desc: historyText, date: new Date().toLocaleString() });

        // 3. Eliminar la transacción pendiente
        pendingTransactions.splice(txIndex, 1);
        
        // 4. Resetear timer
        if(tx.type === 'Retiro') {
            delete user.withdrawalTimer;
        } else {
            delete user.shopTimer;
        }
        
        saveData(); // Guardar cambios en usuarios, historial y transacciones
        
        alert(`Transacción APROBADA. Saldo descontado de ${user.user} y solicitud eliminada.`);
        renderAdminTransactions();
        updateAdminStats();
    }
}

function rejectTransaction(transactionId, userId) {
    const txIndex = pendingTransactions.findIndex(t => t.id === transactionId);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (txIndex === -1 || userIndex === -1) {
        alert("Error: Transacción o Usuario no encontrado.");
        renderAdminTransactions();
        return;
    }
    
    const user = users[userIndex];
    const tx = pendingTransactions[txIndex];
    
    if (confirm(`¿Confirmas el RECHAZO de la transacción ${tx.type} para ${user.user}? Esto ELIMINARÁ la solicitud y devolverá el control de su timer.`)) {
        
        // 1. Agregar al historial del usuario (informando el rechazo)
        const historyText = tx.type === 'Retiro'
            ? `Retiro RECHAZADO: Solicitud a ${tx.bankName} no aprobada. Contacta a soporte.`
            : `Canje RECHAZADO: Solicitud por ${tx.productName} no aprobada. Contacta a soporte.`;
            
        historyLog.push({ userId: user.id, desc: historyText, date: new Date().toLocaleString() });
        
        // 2. Eliminar la transacción pendiente
        pendingTransactions.splice(txIndex, 1);
        
        // 3. Resetear timer para que pueda volver a solicitar
        if(tx.type === 'Retiro') {
             delete user.withdrawalTimer;
        } else {
             delete user.shopTimer;
        }
        
        saveData();

        alert(`Transacción RECHAZADA. Se ha notificado al usuario y la solicitud ha sido eliminada.`);
        renderAdminTransactions();
    }
}


// --- UTILS ---
function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    
    if (id === 'admin-details-modal') {
        selectedUserIndex = -1;
        currentAdminViewedUser = null;
    }
    if (id === 'admin-chat-modal') {
        currentAdminChatUser = null;
    }
}

function logout() {
    // Limpieza de sesión
    localStorage.removeItem('lastUserID');
    currentUser = null;
    currentAdminViewedUser = null;
    currentAdminChatUser = null;
    selectedUserIndex = -1;
    clearInterval(timerInterval);
    timerInterval = null;
    
    // Transición de UI
    document.getElementById('login-form').reset(); // Limpiar inputs de login
    document.getElementById('user-dashboard').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
}


// -------------------------------------------------------------------------------------
// *** FUNCIÓN DE INICIO REEMPLAZADA Y OPTIMIZADA PARA COMPROBACIÓN DE SESIÓN EN MÓVIL ***
// -------------------------------------------------------------------------------------

function checkSessionAndLoad() {
    loadData();
    
    // OCULTAR TODO AL INICIO para evitar destellos
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('user-dashboard').classList.add('hidden');
    document.getElementById('admin-dashboard').classList.add('hidden');
    
    const lastUserID = localStorage.getItem('lastUserID');

    if (lastUserID) {
        if (lastUserID === 'DeckAdmin') {
            loadAdminDashboard();
            return;
        }
        const foundUser = users.find(u => u.id === lastUserID);
        if (foundUser) {
            currentUser = foundUser;
            loadUserDashboard();
            return;
        }
        // Si hay un ID pero el usuario no existe (p. ej., fue eliminado), limpiar sesión
        localStorage.removeItem('lastUserID');
    }
    
    // Si no se carga ninguna sesión, mostrar la pantalla de autenticación
    document.getElementById('auth-screen').classList.remove('hidden');
}

// Llama a la función al cargar el DOM
document.addEventListener('DOMContentLoaded', checkSessionAndLoad);