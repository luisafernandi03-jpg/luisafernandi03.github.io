// Datos del catálogo
const PRODUCTS = [
  { id: 1, name: "Auriculares Inalámbricos", price: 899.00, desc: "Bluetooth 5.2, cancelación de ruido", img: "https://images.unsplash.com/photo-1518441902115-4e1a4c3c9b0a?q=80&w=800&auto=format&fit=crop" },
  { id: 2, name: "Smartwatch", price: 1499.00, desc: "Monitor cardíaco, resistente al agua", img: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?q=80&w=800&auto=format&fit=crop" },
  { id: 3, name: "Power Bank 20000mAh", price: 499.50, desc: "Carga rápida, doble salida USB", img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop" },
  { id: 4, name: "Teclado Mecánico RGB", price: 1199.00, desc: "Switches táctiles, luz personalizable", img: "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=800&auto=format&fit=crop" }
];

// Carrito
const cart = {};

// Render productos
function renderProducts(filter = "") {
  const row = document.getElementById("productsRow");
  row.innerHTML = "";
  const search = filter.trim().toLowerCase();
  const list = PRODUCTS.filter(p => p.name.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search));
  
  if (list.length === 0) {
    row.innerHTML = '<div class="col-12"><p class="text-muted">No se encontraron productos.</p></div>';
    return;
  }

  list.forEach(p => {
    const col = document.createElement("div");
    col.className = "col-sm-6 col-md-4 col-lg-3";
    col.innerHTML = `
      <div class="card product-card h-100">
        <img src="${p.img}" class="card-img-top" alt="${p.name}">
        <div class="card-body">
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text small">${p.desc}</p>
          <p><strong>$${p.price.toFixed(2)}</strong></p>
          <div class="d-flex gap-2">
            <input type="number" min="1" value="1" class="form-control form-control-sm quantityInput">
            <button class="btn btn-sm btn-primary addBtn">Agregar</button>
          </div>
        </div>
      </div>`;
    
    col.querySelector(".addBtn").addEventListener("click", () => {
      const qty = parseInt(col.querySelector(".quantityInput").value) || 1;
      addToCart(p.id, qty);
    });
    row.appendChild(col);
  });
}

// Agregar al carrito
function addToCart(id, qty) {
  if (!cart[id]) cart[id] = 0;
  cart[id] += qty;
  renderCart();
}

// Render carrito
function renderCart() {
  const list = document.getElementById("cartList");
  list.innerHTML = "";
  const ids = Object.keys(cart);

  if (ids.length === 0) {
    list.innerHTML = '<li class="list-group-item">Carrito vacío</li>';
    document.getElementById("invoiceDetails").textContent = "Agrega productos para ver la factura";
    return;
  }

  ids.forEach(id => {
    const p = PRODUCTS.find(x => x.id === +id);
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `
      <div><strong>${p.name}</strong><br><small class="text-muted">$${p.price.toFixed(2)}</small></div>
      <div class="text-end">
        <span class="badge bg-primary rounded-pill">${cart[id]}</span>
        <div class="btn-group btn-group-sm ms-2">
          <button class="btn btn-outline-secondary decBtn">-</button>
          <button class="btn btn-outline-secondary delBtn">x</button>
        </div>
      </div>`;
    li.querySelector(".decBtn").addEventListener("click", () => {
      cart[id] = Math.max(0, cart[id] - 1);
      if (cart[id] === 0) delete cart[id];
      renderCart();
    });
    li.querySelector(".delBtn").addEventListener("click", () => {
      delete cart[id];
      renderCart();
    });
    list.appendChild(li);
  });
  document.getElementById("invoiceDetails").textContent = `${ids.length} productos en el carrito.`;
}

// Calcular factura
function calculateInvoice() {
  const IVA = 0.16;
  let subtotal = 0;

  const tbody = document.getElementById("invoiceTableBody");
  tbody.innerHTML = "";

  for (const id of Object.keys(cart)) {
    const p = PRODUCTS.find(x => x.id === +id);
    const qty = cart[id];
    const total = p.price * qty;
    subtotal += total;
    tbody.innerHTML += `<tr><td>${p.name}</td><td class="text-end">${qty}</td><td class="text-end">$${p.price.toFixed(2)}</td><td class="text-end">$${total.toFixed(2)}</td></tr>`;
  }

  const iva = subtotal * IVA;
  const total = subtotal + iva;

  document.getElementById("subTotalTd").textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById("ivaTd").textContent = `$${iva.toFixed(2)}`;
  document.getElementById("totalTd").textContent = `$${total.toFixed(2)}`;

  const name = document.getElementById("clientName").value || "Cliente no especificado";
  const email = document.getElementById("clientEmail").value || "-";
  const address = document.getElementById("clientAddress").value || "-";
  document.getElementById("invoiceClientInfo").innerHTML = `<strong>${name}</strong><br>${email}<br>${address}`;
  
  document.getElementById("invoiceFull").classList.remove("d-none");
}

// Login
document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("loginName").value;
  const email = document.getElementById("loginEmail").value;
  const pass = document.getElementById("loginPassword").value;
  const result = `Nombre: ${name}\nCorreo: ${email}\nContraseña: ${pass}`;
  document.getElementById("loginOutput").textContent = result;
  document.getElementById("loginResult").classList.remove("d-none");

  const snippet = document.createElement("div");
  snippet.className = "alert alert-info mt-3";
  snippet.innerHTML = `<strong>Usuario conectado:</strong><br>${name} — ${email}`;
  const existing = document.querySelector("#loginSnippet");
  if (existing) existing.remove();
  snippet.id = "loginSnippet";
  document.querySelector("main.container").prepend(snippet);
});

// Eventos
document.getElementById("searchInput").addEventListener("input", e => renderProducts(e.target.value));
document.getElementById("calculateBtn").addEventListener("click", () => {
  if (Object.keys(cart).length === 0) return alert("El carrito está vacío");
  calculateInvoice();
});
document.getElementById("printInvoiceBtn").addEventListener("click", () => {
  calculateInvoice();
  window.print();
});

// Inicializar
renderProducts();
renderCart();
