const STORAGE_KEY = "elo_solidario_doacoes_v1";

// Dados iniciais espelhando o modelo relacional (CATEGORIA, DOADOR_CONTATO, DOACAO)
const INITIAL_DONATIONS = [
  {
    id_doacao: 1,
    titulo: "Cesta básica completa (alimentos não perecíveis)",
    descricao: "Contém arroz 5kg, feijão 2kg, macarrão, óleo, açúcar e café. Todos lacrados e dentro da validade.",
    categoria: "Alimentos",
    localizacao: "Vila Galvão - Guarulhos, SP",
    responsavel: "Ana Paula Santos",
    whatsapp: "5511991234567",
    status: "Disponível",
    data_publicacao: "2026-11-28"
  },
  {
    id_doacao: 2,
    titulo: "Lote com 12 peças de roupas adultas (M e G)",
    descricao: "Calças jeans, camisetas e dois agasalhos higienizados em ótimo estado de conservação.",
    categoria: "Roupas",
    localizacao: "Centro - Guarulhos, SP",
    responsavel: "Carlos Eduardo Lima",
    whatsapp: "5511992345678",
    status: "Disponível",
    data_publicacao: "2026-11-30"
  },
  {
    id_doacao: 3,
    titulo: "Kit de higiene pessoal familiar",
    descricao: "Sabonetes, creme dental, escovas de dente, shampoo e pacote de absorventes novos e lacrados.",
    categoria: "Higiene Pessoal",
    localizacao: "Pimentas - Guarulhos, SP",
    responsavel: "Coletivo Mãos Unidas",
    whatsapp: "5511993456789",
    status: "Disponível",
    data_publicacao: "2026-12-01"
  },
  {
    id_doacao: 4,
    titulo: "Roupas infantis (2 a 4 anos) + par de tênis nº 25",
    descricao: "Conjuntos de inverno e verão limpos e dobrados, prontos para uso.",
    categoria: "Roupas",
    localizacao: "Bonsucesso - Guarulhos, SP",
    responsavel: "Fernanda Rocha",
    whatsapp: "5511994567890",
    status: "Doado",
    data_publicacao: "2026-11-22"
  }
];

function getDonations() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DONATIONS));
    return [...INITIAL_DONATIONS];
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DONATIONS));
    return [...INITIAL_DONATIONS];
  }
}

function saveDonations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function formatDateBR(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function normalizeWhatsApp(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("55") ? digits : `55${digits}`;
}

function createDonationCard(item, allowStatusToggle = true) {
  const isAvailable = item.status === "Disponível";
  const msg = encodeURIComponent(
    `Olá, ${item.responsavel}! Vi a doação "${item.titulo}" no Elo Solidário (Guarulhos - SP) e gostaria de saber se ainda está disponível.`
  );
  const waUrl = `https://wa.me/${normalizeWhatsApp(item.whatsapp)}?text=${msg}`;

  const card = document.createElement("article");
  card.className = "donation-card";
  card.innerHTML = `
    <div>
      <div class="donation-top">
        <span class="cat-tag">${item.categoria}</span>
        <span class="status-badge ${isAvailable ? "status-disponivel" : "status-doado"}">
          ${item.status}
        </span>
      </div>
      <h3>${item.titulo}</h3>
      <p class="donation-desc">${item.descricao}</p>
    </div>

    <div>
      <div class="donation-meta">
        <span><strong>Local:</strong> ${item.localizacao}</span>
        <span><strong>Responsável:</strong> ${item.responsavel}</span>
        <span><strong>Publicado em:</strong> ${formatDateBR(item.data_publicacao)}</span>
      </div>
      <div class="donation-actions" style="margin-top: 0.75rem;">
        ${
          isAvailable
            ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">Contato WhatsApp</a>`
            : `<span class="small-note">Item já entregue à comunidade</span>`
        }
        ${
          allowStatusToggle
            ? `<button type="button" class="btn btn-status" data-id="${item.id_doacao}">
                 ${isAvailable ? "Marcar como Doado" : "Reabrir Doação"}
               </button>`
            : ""
        }
      </div>
    </div>
  `;

  if (allowStatusToggle) {
    const toggleBtn = card.querySelector(".btn-status");
    toggleBtn.addEventListener("click", () => {
      const list = getDonations();
      const idx = list.findIndex((d) => d.id_doacao === item.id_doacao);
      if (idx !== -1) {
        list[idx].status = list[idx].status === "Disponível" ? "Doado" : "Disponível";
        saveDonations(list);
        renderMural();
      }
    });
  }

  return card;
}

// Renderização da Home
function renderHome() {
  const totalEl = document.getElementById("stat-total");
  const featuredEl = document.getElementById("home-featured");
  if (!totalEl || !featuredEl) return;

  const list = getDonations();
  const disponiveis = list.filter((d) => d.status === "Disponível");
  const doados = list.filter((d) => d.status === "Doado");

  totalEl.textContent = list.length;
  document.getElementById("stat-disponiveis").textContent = disponiveis.length;
  document.getElementById("stat-doados").textContent = doados.length;

  featuredEl.innerHTML = "";
  disponiveis.slice(0, 3).forEach((item) => {
    featuredEl.appendChild(createDonationCard(item, false));
  });
}

// Renderização do Mural
function renderMural() {
  const listaEl = document.getElementById("mural-lista");
  const feedbackEl = document.getElementById("mural-feedback");
  if (!listaEl) return;

  const catFilter = document.getElementById("filtro-categoria")?.value || "todas";
  const statusFilter = document.getElementById("filtro-status")?.value || "todos";
  const searchFilter = (document.getElementById("filtro-busca")?.value || "").trim().toLowerCase();

  const all = getDonations();
  const filtered = all.filter((item) => {
    const matchCat = catFilter === "todas" || item.categoria === catFilter;
    const matchStatus = statusFilter === "todos" || item.status === statusFilter;
    const matchSearch =
      !searchFilter ||
      item.titulo.toLowerCase().includes(searchFilter) ||
      item.descricao.toLowerCase().includes(searchFilter) ||
      item.localizacao.toLowerCase().includes(searchFilter);
    return matchCat && matchStatus && matchSearch;
  });

  feedbackEl.textContent = `Exibindo ${filtered.length} de ${all.length} publicações em Guarulhos - SP.`;
  listaEl.innerHTML = "";

  if (filtered.length === 0) {
    listaEl.innerHTML = `<div class="card"><p>Nenhuma doação encontrada com os filtros selecionados.</p></div>`;
    return;
  }

  filtered.forEach((item) => {
    listaEl.appendChild(createDonationCard(item, true));
  });
}

// Formulário de Cadastro de Doação
function setupForm() {
  const form = document.getElementById("form-doacao");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const titulo = document.getElementById("titulo").value.trim();
    const categoria = document.getElementById("categoria").value;
    const localizacao = document.getElementById("localizacao").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const responsavel = document.getElementById("responsavel").value.trim();
    const whatsapp = document.getElementById("whatsapp").value.trim();
    const termo = document.getElementById("termo-seguranca").checked;
    const msgEl = document.getElementById("form-mensagem");

    const digits = whatsapp.replace(/\D/g, "");
    if (!titulo || !categoria || !localizacao || !descricao || !responsavel || digits.length < 10 || !termo) {
      msgEl.hidden = false;
      msgEl.className = "alert alert-error";
      msgEl.textContent =
        "Preencha todos os campos obrigatórios, informe um WhatsApp válido com DDD e aceite a orientação de segurança.";
      return;
    }

    const list = getDonations();
    const nextId = list.length ? Math.max(...list.map((d) => d.id_doacao)) + 1 : 1;
    const today = new Date().toISOString().slice(0, 10);

    const newDonation = {
      id_doacao: nextId,
      titulo,
      descricao,
      categoria,
      localizacao,
      responsavel,
      whatsapp: normalizeWhatsApp(whatsapp),
      status: "Disponível",
      data_publicacao: today
    };

    list.unshift(newDonation);
    saveDonations(list);

    msgEl.hidden = false;
    msgEl.className = "alert alert-success";
    msgEl.textContent = "Doação publicada com sucesso no banco local! Redirecionando para o mural...";

    setTimeout(() => {
      window.location.href = "mural.html";
    }, 1000);
  });
}

// Botão de reset na página de contato
function setupReset() {
  const btn = document.getElementById("btn-reset-demo");
  if (!btn) return;
  btn.addEventListener("click", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DONATIONS));
    const msg = document.getElementById("reset-msg");
    if (msg) msg.textContent = "Dados iniciais restaurados com sucesso!";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderHome();
  renderMural();
  setupForm();
  setupReset();

  ["filtro-categoria", "filtro-status"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", renderMural);
  });
  const searchEl = document.getElementById("filtro-busca");
  if (searchEl) searchEl.addEventListener("input", renderMural);
});
