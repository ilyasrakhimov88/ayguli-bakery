// --- ДАННЫЕ ---
const products = [
  { id: 1, name: 'Беляш домашний', price: 80, category: 'Беляши', emoji: '🍘', weight: 120 },
  { id: 2, name: 'Пирожок с капустой', price: 50, category: 'Беляши', emoji: '🍘', weight: 90 },
  { id: 3, name: 'Пирог закрытый', price: 180, category: 'Торты', emoji: '🍰', weight: 800 },
  { id: 4, name: 'Медовик кусочек', price: 150, category: 'Торты', emoji: '🍰', weight: 150 },
  { id: 5, name: 'Эклер ванильный', price: 65, category: 'Пироженки', emoji: '🍰', weight: 80 },
  { id: 6, name: 'Нежное пирожное', price: 70, category: 'Пироженки', emoji: '🍮', weight: 90 },
  { id: 7, name: 'Морс клюквенный', price: 100, category: 'Напитки', emoji: '🍹', weight: 400, unit: 'мл' },
  { id: 8, name: 'Кофе', price: 140, category: 'Напитки', emoji: '☕', weight: 250, unit: 'мл' },
  { id: 9, name: 'Хлеб', price: 50, category: 'Хлеб', emoji: '🍞', weight: 500 },
  { id: 10, name: 'Трубочка заварная', price: 65, category: 'Выпечка', emoji: '🍩', weight: 80 },
  { id: 11, name: 'Мини-пицца', price: 80, category: 'Пиццы', emoji: '🍕', weight: 180 },
  { id: 12, name: 'Курник', price: 80, category: 'Пирог', emoji: '🍗', weight: 700 },
  { id: 13, name: 'Хот-дог классический', price: 90, category: 'Хот-доги', emoji: '🌭', weight: 220 },
  { id: 14, name: 'Компот яблочный', price: 140, category: 'Напитки', emoji: '🍹', weight: 400, unit: 'мл' },
  { id: 15, name: 'Пирог с вишней', price: 180, category: 'Пироги', emoji: '🍰', weight: 900 },
  { id: 16, name: 'Чай', price: 40, category: 'Напитки', emoji: '🍵', weight: 250, unit: 'мл' },
  { id: 17, name: 'Сосиска в тесте', price: 60, category: 'Выпечка', emoji: '🌭', weight: 110 },
  { id: 18, name: 'Пикник', price: 60, category: 'Выпечка', emoji: '🍫', weight: 90 },
  { id: 19, name: 'Лапша домашняя', price: 120, category: 'Блюда', emoji: '🍜', weight: 400 },
  { id: 20, name: 'Бишбармак', price: 180, category: 'Блюда', emoji: '🍲', weight: 600 },
  { id: 21, name: 'Морковное печенье', price: 550, category: 'Выпечка', emoji: '🍪', weight: 1000 },
  { id: 22, name: 'Лепёшка сюсю икмяк', price: 60, category: 'Выпечка', emoji: '🍘', weight: 300 },
  { id: 23, name: 'Орешки со сгущёнкой', price: 0, category: 'Пироженки', emoji: '🍬', weight: 0 }
];

// --- ФОТО ТОВАРОВ ---
// Карточка сама ищет файл images/ID.jpg (затем .jpeg, .png, .webp).
// Нашла файл — показывает фото. Не нашла — эмодзи остаётся, ничего не ломается.
(function() {
  const st = document.createElement('style');
  st.textContent = '.card-photo{width:100%;height:100%;object-fit:cover;display:block}';
  document.head.appendChild(st);
})();

function loadProductPhoto(card, prod) {
  const block = card.querySelector('.emoji-block');
  if (!block) return;
  const exts = ['jpg', 'jpeg', 'png', 'webp'];
  let i = 0;
  const tryNext = function() {
    if (i >= exts.length) return; // файла нет — эмодзи остаётся
    const probe = new Image();
    probe.onload = function() {
      block.innerHTML = '';
      probe.className = 'card-photo';
      probe.alt = prod.name;
      block.appendChild(probe);
    };
    probe.onerror = function() { i++; tryNext(); };
    probe.src = 'images/' + prod.id + '.' + exts[i];
  };
  tryNext();
}

// --- ВЕС: ФОРМАТИРОВАНИЕ ---
// До килограмма — в граммах, от килограмма — с запятой (1,5 кг).
function fmtWeight(grams) {
  if (!grams || grams <= 0) return '';
  if (grams < 1000) return grams + ' г';
  const kg = grams / 1000;
  return (Number.isInteger(kg) ? kg : kg.toFixed(1).replace('.', ',')) + ' кг';
}

// --- ПАГИНИРОВКА КАТАЛОГА ---
// Номер страницы читается из #хэша (catalog.html#3) — так работает любое число страниц.
const PAGE = parseInt((location.hash.match(/\d+/) || [])[0] || document.body.dataset.page || '1');
const PAGE_SIZE = 9;

// Активный фильтр сохраняется между страницами (index.html <-> catalog.html)
let activeFilter = sessionStorage.getItem('activeFilter') || 'Все';

let cart = JSON.parse(localStorage.getItem('cart')) || {};
let user = JSON.parse(sessionStorage.getItem('user')) || null;
let authAttempts = parseInt(localStorage.getItem('auth_attempts') || '0');
let authBlockUntil = parseInt(localStorage.getItem('auth_block_until') || '0');

// --- БЕЗОПАСНОСТЬ ---
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// --- КОРЗИНА: ОБЩЕЕ ---
function updateCartBadge() {
  const count = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id) {
  if (!cart[id]) cart[id] = { qty: 0 };
  cart[id].qty++;
  saveCart();
}

function changeQty(id, delta) {
  if (cart[id]) {
    cart[id].qty = Math.max(0, cart[id].qty + delta);
    if (cart[id].qty === 0) delete cart[id];
    saveCart();
    renderCartPage();
  }
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCartPage();
}

function clearCart() {
  cart = {};
  saveCart();
  renderCartPage();
}

function getTotal() {
  return Object.entries(cart).reduce((sum, [id, item]) => {
    const prod = products.find(p => p.id == id);
    return prod ? sum + prod.price * item.qty : sum;
  }, 0);
}

// Общий вес заказа (только товары с известным весом)
function getTotalWeight() {
  return Object.entries(cart).reduce((sum, [id, item]) => {
    const prod = products.find(p => p.id == id);
    return (prod && prod.weight) ? sum + prod.weight * item.qty : sum;
  }, 0);
}

// --- ГЛАВНАЯ: ТОВАРЫ И ФИЛЬТРЫ ---
// Фильтр ищет по ВСЕМУ каталогу, затем результат делится на страницы.
function getFilteredProducts(filter) {
  return filter === 'Все' ? products : products.filter(p => p.category === filter);
}

function renderProducts(filter, pageNum) {
  const grid = document.getElementById('product-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const filtered = getFilteredProducts(filter);
  const start = (pageNum - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);
  pageItems.forEach(prod => {
    const card = document.createElement('article');
    card.className = 'card';
    // Товары «без цены» — весовые: цена уточняется у продавца, кнопки «В корзину» нет
    const infoHtml = prod.price > 0
      ? `<div class="price">${prod.price} ₽</div>
         <button class="btn-add">В корзину</button>`
      : `<div class="price price-by-weight">Цена по весу</div>
         <div class="weight-note">Продажа на вес — цену уточняйте в пекарне</div>`;
    card.innerHTML = `
      <div class="emoji-block"><span class="card-emoji">${prod.emoji}</span></div>
      <h3>${escapeHtml(prod.name)}</h3>
      <div class="card-weight">${fmtWeight(prod.weight)}</div>
      ${infoHtml}
    `;
    const btn = card.querySelector('.btn-add');
    if (btn) btn.onclick = () => addToCart(prod.id);
    grid.appendChild(card);
    loadProductPhoto(card, prod);
  });
}

function renderPagination(filter, pageNum) {
  const container = document.getElementById('pagination');
  if (!container) return;
  container.innerHTML = '';
  const filtered = getFilteredProducts(filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (i === pageNum ? ' active' : '');
    btn.textContent = i;
    if (i === pageNum) {
      btn.disabled = true;
    } else {
      // Страница передаётся через #хэш: catalog.html#3 — так работает любое число страниц
      btn.onclick = () => {
        sessionStorage.setItem('activeFilter', filter);
        window.location.href = (i === 1 ? 'index.html' : 'catalog.html') + (i > 1 ? '#' + i : '');
      };
    }
    container.appendChild(btn);
  }
}

function renderCategories(filter) {
  const container = document.getElementById('category-filters');
  if (!container) return;
  // Категории собираются по ВСЕМУ каталогу — видны на обеих страницах
  const cats = ['Все', ...new Set(products.map(p => p.category))];
  container.innerHTML = '';
  cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (cat === filter ? ' active' : '');
    btn.textContent = cat;
    btn.onclick = () => {
      sessionStorage.setItem('activeFilter', cat);
      renderAll(cat, 1); // при смене фильтра всегда возвращаемся на страницу 1
    };
    container.appendChild(btn);
  });
}

function renderAll(filter, pageNum) {
  // Страховка: страница не может быть больше, чем страниц у результата фильтра
  const maxPage = Math.max(1, Math.ceil(getFilteredProducts(filter).length / PAGE_SIZE));
  pageNum = Math.min(Math.max(1, pageNum), maxPage);
  renderCategories(filter);
  renderProducts(filter, pageNum);
  renderPagination(filter, pageNum);
}

// --- СТРАНИЦА КОРЗИНЫ ---
function renderCartPage() {
  const itemsDiv = document.getElementById('cart-items');
  const totalEl = document.getElementById('total-sum');
  const weightEl = document.getElementById('total-weight');
  const orderBtn = document.getElementById('order-btn');
  const clearBtn = document.getElementById('clear-cart-btn');
  if (!itemsDiv) return;

  let html = '';
  let hasItems = false;
  Object.entries(cart).forEach(([id, item]) => {
    const prod = products.find(p => p.id == id);
    if (!prod) return;
    hasItems = true;
    const lineWeight = prod.weight ? ` · ${fmtWeight(prod.weight * item.qty)}` : '';
    html += `
      <div class="cart-item">
        <span class="cart-item-name">${escapeHtml(prod.name)} × ${item.qty}${lineWeight}</span>
        <div class="cart-item-right">
          <span class="cart-item-price">${prod.price * item.qty} ₽</span>
          <div class="cart-item-controls">
            <button aria-label="Меньше" onclick="changeQty(${id}, -1)">−</button>
            <button aria-label="Больше" onclick="changeQty(${id}, 1)">+</button>
          </div>
          <button class="btn-remove" onclick="removeFromCart(${id})">Удалить</button>
        </div>
      </div>`;
  });
  if (!hasItems) html = '<p>Корзина пуста.</p>';
  itemsDiv.innerHTML = html;
  totalEl.textContent = getTotal() + ' ₽';
  if (weightEl) {
    const totalWeight = getTotalWeight();
    weightEl.textContent = totalWeight > 0 ? 'Вес заказа: ' + fmtWeight(totalWeight) : '';
  }
  orderBtn.disabled = !hasItems;
  if (clearBtn) clearBtn.style.display = hasItems ? 'inline-block' : 'none';
}

// --- АУТЕНТИФИКАЦИЯ ---
function generateCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function openAuth() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.style.display = 'block';
  checkAuthBlock();
}

function closeAuth() {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.style.display = 'none';
  document.getElementById('code-step').style.display = 'none';
  document.getElementById('phone-input').value = '';
  document.getElementById('code-input').value = '';
  document.getElementById('attempts-info').textContent = '';
}

function checkAuthBlock() {
  const now = Date.now();
  const phoneInput = document.getElementById('phone-input');
  const sendBtn = document.getElementById('send-code-btn');
  const info = document.getElementById('attempts-info');
  if (!phoneInput) return;
  if (now < authBlockUntil) {
    const secLeft = Math.ceil((authBlockUntil - now) / 1000);
    phoneInput.disabled = true;
    sendBtn.disabled = true;
    info.textContent = `Блокировка на ${secLeft} сек.`;
    setTimeout(checkAuthBlock, 1000);
  } else {
    phoneInput.disabled = false;
    sendBtn.disabled = false;
    info.textContent = '';
  }
}

const phoneInput = document.getElementById('phone-input');
if (phoneInput) {
  phoneInput.addEventListener('input', function() {
    let digits = this.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7')) digits = '7' + digits;
    digits = digits.slice(0, 11);
    let out = '+7';
    if (digits.length > 1) out += ' ' + digits.slice(1, 4);
    if (digits.length > 4) out += ' ' + digits.slice(4, 7);
    if (digits.length > 7) out += '-' + digits.slice(7, 9);
    if (digits.length > 9) out += '-' + digits.slice(9, 11);
    this.value = out;
    document.getElementById('send-code-btn').disabled = digits.length !== 11;
  });
}

const sendBtn = document.getElementById('send-code-btn');
if (sendBtn) {
  sendBtn.onclick = function() {
    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length !== 11) return alert('Введите корректный номер');
    const code = generateCode();
    // В реальном проекте здесь отправка SMS через API сервера
    document.getElementById('demo-code').textContent = code;
    sessionStorage.setItem('demo_code', code);
    document.getElementById('code-step').style.display = 'block';
  };
}

const verifyBtn = document.getElementById('verify-code-btn');
if (verifyBtn) {
  verifyBtn.onclick = function() {
    const entered = document.getElementById('code-input').value;
    const realCode = sessionStorage.getItem('demo_code');
    if (entered === realCode) {
      user = { phone: document.getElementById('phone-input').value };
      sessionStorage.setItem('user', JSON.stringify(user));
      localStorage.removeItem('auth_attempts');
      localStorage.removeItem('auth_block_until');
      closeAuth();
      updateHeaderAuth();
    } else {
      authAttempts++;
      localStorage.setItem('auth_attempts', authAttempts);
      if (authAttempts >= 3) {
        authBlockUntil = Date.now() + 30000;
        localStorage.setItem('auth_block_until', authBlockUntil);
        alert('Превышено число попыток. Блокировка на 30 секунд.');
        closeAuth();
      } else {
        document.getElementById('attempts-info').textContent =
          `Неверный код. Осталось попыток: ${3 - authAttempts}`;
        document.getElementById('code-input').value = '';
      }
    }
  };
}

function updateHeaderAuth() {
  const navBtn = document.querySelector('.nav__btn');
  if (!navBtn) return;
  if (user) {
    navBtn.textContent = `Выйти (${user.phone.slice(-4)})`;
    navBtn.onclick = () => {
      user = null;
      sessionStorage.removeItem('user');
      updateHeaderAuth();
      renderCartPage();
    };
  } else {
    navBtn.textContent = 'Войти';
    navBtn.onclick = openAuth;
  }
}

// --- ОФОРМЛЕНИЕ ЗАКАЗА ---
const orderBtn = document.getElementById('order-btn');
if (orderBtn) {
  orderBtn.addEventListener('click', () => {
    if (!user) {
      alert('Сначала войдите по номеру телефона.');
      openAuth();
      return;
    }
    document.querySelector('.cart-section').style.display = 'none';
    document.getElementById('order-form').style.display = 'block';
  });
}

// Кнопка "Очистить корзину" — удаляет всё разом
const clearCartBtn = document.getElementById('clear-cart-btn');
if (clearCartBtn) {
  clearCartBtn.addEventListener('click', () => {
    if (confirm('Удалить все товары из корзины?')) clearCart();
  });
}

const checkoutForm = document.getElementById('checkout-form');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone-order').value.replace(/\D/g, '');
    if (name.length < 2) return alert('Введите имя (минимум 2 символа)');
    if (phone.length !== 11) return alert('Введите корректный номер телефона');
    const orderNum = 'AIG-' + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('order-number').textContent = orderNum;
    document.getElementById('order-form').style.display = 'none';
    document.getElementById('success-screen').style.display = 'block';
    cart = {};
    saveCart();
    updateCartBadge();
  });
}

const deliveryType = document.getElementById('delivery-type');
if (deliveryType) {
  deliveryType.addEventListener('change', function() {
    document.getElementById('address-label').style.display =
      this.value === 'delivery' ? 'block' : 'none';
  });
}

// --- ИНИЦИАЛИЗАЦИЯ ---
window.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  updateHeaderAuth();
  if (location.pathname.includes('checkout')) {
    renderCartPage();
  } else {
    // Если сохранённый фильтр даёт мало товаров, страница PAGE может быть пустой —
    // в этом случае открываем страницу 1.
    const filtered = getFilteredProducts(activeFilter);
    const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const startPage = Math.min(PAGE, maxPage);
    renderAll(activeFilter, startPage);
  }
});
