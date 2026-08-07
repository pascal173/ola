function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  document.documentElement.dataset.theme = theme;

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", theme === "dark");
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem(THEME_KEY, next);
      document.querySelectorAll("[data-theme-toggle]").forEach((item) => {
        item.setAttribute("aria-pressed", next === "dark");
      });
    });
  });
}

function initNavigation() {
  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", isOpen);
    });
  }

  const authLinks = document.querySelectorAll("[data-auth-link]");
  authLinks.forEach((link) => {
    link.textContent = isLoggedIn() ? "Upload" : "Login";
    link.href = isLoggedIn() ? "upload.html" : "login.html";
  });

  const logoutButton = document.querySelector("[data-logout]");
  if (logoutButton) {
    logoutButton.hidden = !isLoggedIn();
    logoutButton.addEventListener("click", () => {
      setLoggedIn(false);
      window.location.href = "index.html";
    });
  }
}

function artworkCard(art) {
  return `
    <article class="art-card">
      <a href="artwork.html?id=${encodeURIComponent(art.id)}">
        <img src="${art.image}" alt="${art.title} by ${art.artist}" />
        <div>
          <span>${art.category}</span>
          <h3>${art.title}</h3>
          <p>${art.status} - ${art.price}</p>
        </div>
      </a>
    </article>
  `;
}

function renderFeatured() {
  const grid = document.querySelector("[data-featured-grid]");
  if (!grid) return;

  const featured = getStoredArtworks().filter((art) => art.featured).slice(0, 3);
  grid.innerHTML = featured.map(artworkCard).join("");
}

function renderGallery() {
  const grid = document.querySelector("[data-gallery-grid]");
  if (!grid) return;

  const search = document.querySelector("[data-search]");
  const category = document.querySelector("[data-category]");
  const status = document.querySelector("[data-status]");
  const count = document.querySelector("[data-count]");
  const artworks = getStoredArtworks();

  const categories = ["All", ...new Set(artworks.map((art) => art.category))];
  category.innerHTML = categories.map((item) => `<option value="${item}">${item}</option>`).join("");

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    const selectedCategory = category.value;
    const selectedStatus = status.value;
    const filtered = artworks.filter((art) => {
      const matchesQuery = [art.title, art.artist, art.category, art.description].join(" ").toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "All" || art.category === selectedCategory;
      const matchesStatus = selectedStatus === "All" || art.status === selectedStatus;
      return matchesQuery && matchesCategory && matchesStatus;
    });

    grid.innerHTML = filtered.length ? filtered.map(artworkCard).join("") : `<p class="empty-state">No drawings match that search.</p>`;
    count.textContent = `${filtered.length} drawing${filtered.length === 1 ? "" : "s"}`;
  }

  [search, category, status].forEach((control) => control.addEventListener("input", applyFilters));
  applyFilters();
}

function renderArtworkDetail() {
  const detail = document.querySelector("[data-artwork-detail]");
  if (!detail) return;

  const id = new URLSearchParams(window.location.search).get("id");
  const art = getArtwork(id);

  if (!art) {
    detail.innerHTML = `
      <section class="page-hero compact">
        <p class="eyebrow">Not found</p>
        <h1>Artwork unavailable</h1>
        <p>This drawing may have been removed from the gallery.</p>
        <a class="primary-btn" href="gallery.html">Back to gallery</a>
      </section>
    `;
    return;
  }

  document.title = `${art.title} | Ola Gallery`;
  detail.innerHTML = `
    <section class="artwork-detail">
      <img src="${art.image}" alt="${art.title} by ${art.artist}" />
      <div class="detail-copy">
        <p class="eyebrow">${art.category} drawing</p>
        <h1>${art.title}</h1>
        <p class="lead">${art.description}</p>
        <dl>
          <div><dt>Artist</dt><dd>${art.artist}</dd></div>
          <div><dt>Year</dt><dd>${art.year}</dd></div>
          <div><dt>Size</dt><dd>${art.size}</dd></div>
          <div><dt>Status</dt><dd>${art.status}</dd></div>
          <div><dt>Price</dt><dd>${art.price}</dd></div>
        </dl>
        <div class="button-row">
          <a class="primary-btn" href="contact.html?artwork=${encodeURIComponent(art.title)}">Ask about this work</a>
          <a class="ghost-btn" href="gallery.html">Back to gallery</a>
        </div>
      </div>
    </section>
  `;
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const artwork = new URLSearchParams(window.location.search).get("artwork");
  if (artwork) {
    form.querySelector("[name='message']").value = `Hello, I would like to ask about ${artwork}.`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    document.querySelector("[data-form-status]").textContent = "Message drafted. Connect this form to your email service when you publish.";
  });
}

function initLogin() {
  const form = document.querySelector("[data-login-form]");
  if (!form) return;

  if (isLoggedIn()) window.location.href = "upload.html";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = form.username.value.trim();
    const password = form.password.value;

    if (username === "artist" && password === "gallery2026") {
      setLoggedIn(true);
      window.location.href = "upload.html";
      return;
    }

    document.querySelector("[data-login-status]").textContent = "Use artist / gallery2026 for this static demo.";
  });
}

function initUploadPage() {
  const page = document.querySelector("[data-upload-page]");
  if (!page) return;

  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }

  const form = document.querySelector("[data-art-form]");
  const list = document.querySelector("[data-admin-list]");
  const preview = document.querySelector("[data-preview]");
  let editingId = null;
  let uploadedImage = "";

  function resetForm() {
    editingId = null;
    uploadedImage = "";
    form.reset();
    form.featured.checked = false;
    preview.src = "assets/art/after-rain.jpg";
    form.querySelector("button[type='submit']").textContent = "Add drawing";
  }

  function renderAdminList() {
    const artworks = getStoredArtworks();
    list.innerHTML = artworks
      .map(
        (art) => `
          <article class="admin-item">
            <img src="${art.image}" alt="${art.title}" />
            <div>
              <h3>${art.title}</h3>
              <p>${art.category} - ${art.status}</p>
            </div>
            <button type="button" data-edit="${art.id}">Edit</button>
            <button type="button" data-delete="${art.id}">Delete</button>
          </article>
        `,
      )
      .join("");
  }

  form.image.addEventListener("change", () => {
    const file = form.image.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      uploadedImage = reader.result;
      preview.src = uploadedImage;
    };
    reader.readAsDataURL(file);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const artworks = getStoredArtworks();
    const existing = artworks.find((art) => art.id === editingId);
    const art = {
      id: existing?.id || makeArtworkId(form.title.value),
      title: form.title.value.trim(),
      artist: "Mara Ibekwe",
      category: form.category.value,
      year: form.year.value.trim(),
      size: form.size.value.trim(),
      status: form.status.value,
      price: form.price.value.trim(),
      image: uploadedImage || existing?.image || "assets/art/after-rain.jpg",
      featured: form.featured.checked,
      description: form.description.value.trim(),
    };

    const next = existing ? artworks.map((item) => (item.id === existing.id ? art : item)) : [art, ...artworks];
    saveArtworks(next);
    renderAdminList();
    resetForm();
  });

  list.addEventListener("click", (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;
    const artworks = getStoredArtworks();

    if (editId) {
      const art = artworks.find((item) => item.id === editId);
      editingId = art.id;
      uploadedImage = "";
      form.title.value = art.title;
      form.category.value = art.category;
      form.year.value = art.year;
      form.size.value = art.size;
      form.status.value = art.status;
      form.price.value = art.price;
      form.description.value = art.description;
      form.featured.checked = art.featured;
      preview.src = art.image;
      form.querySelector("button[type='submit']").textContent = "Save changes";
    }

    if (deleteId) {
      saveArtworks(artworks.filter((item) => item.id !== deleteId));
      renderAdminList();
      resetForm();
    }
  });

  document.querySelector("[data-reset-form]").addEventListener("click", resetForm);
  renderAdminList();
  resetForm();
}

initTheme();
initNavigation();
renderFeatured();
renderGallery();
renderArtworkDetail();
initContactForm();
initLogin();
initUploadPage();
