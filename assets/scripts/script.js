// URL
const BASE_URL = "https://striveschool-api.herokuapp.com/api/product/";

// Token
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OGNkMGE3ZDZmMzAyMjAwMTUxMDgwYmUiLCJpYXQiOjE3NTgyNzAzMTEsImV4cCI6MTc1OTQ3OTkxMX0.enJTEhei3fXv9AozGjaHIUrSzQ0epMHmclElkmhAxAE";

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${TOKEN}`,
};

// ==========================
// UTILITY
// ==========================
function handleFetchError(res) {
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return res.json();
}

function getIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// ==========================
// HOMEPAGE
// ==========================
function fetchProducts() {
  const container = document.getElementById("products-container");
  if (!container) return;

  fetch(`${BASE_URL}/`, { headers })
    .then(handleFetchError)
    .then((data) => {
      container.innerHTML = "";
      data.forEach((product) => {
        container.innerHTML += `
          <div class="col-md-4 mb-3">
            <div class="card">
              <img src="${product.imageUrl}" class="card-img-top" alt="${product.name}">
              <div class="card-body">
                <h5 class="card-title">${product.name}</h5>
                <p class="card-text">${product.description.substring(0, 60)}...</p>
                <button class="btn btn-primary" onclick="goToDetail('${product._id}')">Scopri di più</button>
                <button class="btn btn-secondary" onclick="goToBackoffice('${product._id}')">Modifica</button>
              </div>
            </div>
          </div>
        `;
      });
    })
    .catch((err) => console.error(err));
}

function goToDetail(id) {
  window.location.href = `detail.html?id=${id}`;
}

function goToBackoffice(id) {
  window.location.href = `backoffice.html?id=${id}`;
}

// ==========================
// BACKOFFICE - FORM PRODOTTO
// ==========================
function initBackoffice() {
  const form = document.getElementById("product-form");
  const submitBtn = document.getElementById("submit-btn");
  const resetBtn = document.getElementById("reset-btn");
  const deleteBtn = document.getElementById("delete-btn");

  if (!form) return;

  const productId = getIdFromURL();

  if (productId) {
    deleteBtn.classList.remove("d-none");
    submitBtn.textContent = "Modifica";

    fetch(`${BASE_URL}/${productId}`, { headers })
      .then(handleFetchError)
      .then((product) => {
        form.name.value = product.name;
        form.description.value = product.description;
        form.price.value = product.price;
        form.imageUrl.value = product.imageUrl;
      })
      .catch((err) => alert("Errore nel recupero prodotto: " + err.message));
  }

  // Reset form
  resetBtn.addEventListener("click", () => form.reset());

  // Submit form
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value,
      description: form.description.value,
      brand: form.brand.value,
      price: parseFloat(form.price.value),
      imageUrl: form.imageUrl.value,
    };

    const method = productId ? "PUT" : "POST";
    const endpoint = productId ? `${BASE_URL}/${productId}` : `${BASE_URL}`;

    fetch(endpoint, {
      method,
      headers,
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(() => {
        alert(productId ? "Prodotto modificato con successo!" : "Prodotto aggiunto con successo!");
        if (!productId) form.reset();
      })
      .catch((err) => alert("Errore durante l'operazione: " + err.message));
  });

  // Delete prodotto
  deleteBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler eliminare questo prodotto?")) {
      fetch(`${BASE_URL}/${productId}`, { method: "DELETE", headers })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          alert("Prodotto eliminato con successo!");
          window.location.href = "index.html";
        })
        .catch((err) => alert("Errore durante l'eliminazione: " + err.message));
    }
  });
}

// ==========================
// DETTAGLIO PRODOTTO
// ==========================
function initDetailPage() {
  const id = getIdFromURL();
  if (!id) return;

  const imageEl = document.getElementById("detail-image");
  const nameEl = document.getElementById("detail-name");
  const descEl = document.getElementById("detail-description");
  const priceEl = document.getElementById("detail-price");

  if (!imageEl || !nameEl || !descEl || !priceEl) return;

  fetch(`${BASE_URL}/${id}`, { headers })
    .then(handleFetchError)
    .then((product) => {
      imageEl.src = product.imageUrl;
      imageEl.alt = product.name;
      nameEl.textContent = product.name;
      descEl.textContent = product.description;
      priceEl.textContent = "$" + product.price;
    })
    .catch((err) => alert("Errore nel recupero del prodotto: " + err.message));
}

document.addEventListener("DOMContentLoaded", () => {
  fetchProducts();
  initBackoffice();
  initDetailPage();
});
