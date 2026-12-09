const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const money = (n) => `€${Number(n).toFixed(2)}`;
const initials = (name) =>
    name
        .split(" ")
        .map((x) => x[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
let products = [
    {
        id: 1,
        name: "Chave de impacto 18V",
        sku: "TL-018-IM",
        category: "Ferramentas eléctricas",
        brand: "ForgePro",
        price: 129.9,
        stock: 24,
        status: "Em stock",
        image: "🔧",
        description:
            "Chave de impacto compacta para trabalhos exigentes, com bateria de longa duração e controlo de velocidade.",
    },
    {
        id: 2,
        name: "Berbequim sem fios",
        sku: "TL-024-DR",
        category: "Ferramentas eléctricas",
        brand: "NordWerk",
        price: 89.5,
        stock: 8,
        status: "Stock baixo",
        image: "🛠️",
        description:
            "Berbequim versátil para perfuração e aparafusamento em diferentes materiais.",
    },
    {
        id: 3,
        name: "Conjunto de chaves",
        sku: "TL-110-WS",
        category: "Ferramentas manuais",
        brand: "ForgePro",
        price: 34.99,
        stock: 52,
        status: "Em stock",
        image: "🗝️",
        description:
            "Conjunto de chaves de precisão com acabamento resistente e estojo organizado.",
    },
    {
        id: 4,
        name: "Serra circular compacta",
        sku: "TL-330-CS",
        category: "Corte e serra",
        brand: "BuildMate",
        price: 159,
        stock: 0,
        status: "Esgotado",
        image: "⚙️",
        description:
            "Serra circular compacta com guia de corte para acabamentos precisos.",
    },
    {
        id: 5,
        name: "Aparafusadora eléctrica",
        sku: "TL-045-SD",
        category: "Ferramentas eléctricas",
        brand: "NordWerk",
        price: 59.9,
        stock: 17,
        status: "Em stock",
        image: "🔩",
        description:
            "Aparafusadora leve com punho ergonómico e múltiplos níveis de torque.",
    },
    {
        id: 6,
        name: "Óculos de protecção",
        sku: "TL-600-SF",
        category: "Segurança",
        brand: "SafeLine",
        price: 12.5,
        stock: 5,
        status: "Stock baixo",
        image: "🥽",
        description:
            "Óculos de protecção com lentes resistentes a impactos e ajuste confortável.",
    },
    {
        id: 7,
        name: "Martelo de carpinteiro",
        sku: "TL-090-HM",
        category: "Ferramentas manuais",
        brand: "BuildMate",
        price: 18.75,
        stock: 31,
        status: "Em stock",
        image: "🔨",
        description:
            "Martelo equilibrado com cabo antiderrapante para uso diário.",
    },
    {
        id: 8,
        name: "Mala de ferramentas",
        sku: "TL-800-CT",
        category: "Organização",
        brand: "ForgePro",
        price: 42,
        stock: 12,
        status: "Em stock",
        image: "🧰",
        description:
            "Mala robusta com compartimentos ajustáveis para transportar ferramentas.",
    },
];
let users = [
    {
        id: 1,
        name: "Elvis Prizley",
        email: "elvis.prizley@example.com",
        role: "Administrador",
        status: "Activo",
    },
    {
        id: 2,
        name: "Maria Santos",
        email: "maria.santos@example.com",
        role: "Gestor",
        status: "Activo",
    },
    {
        id: 3,
        name: "João Pereira",
        email: "joao.pereira@example.com",
        role: "Utilizador",
        status: "Activo",
    },
    {
        id: 4,
        name: "Ana Costa",
        email: "ana.costa@example.com",
        role: "Utilizador",
        status: "Inactivo",
    },
    {
        id: 5,
        name: "Miguel Ferreira",
        email: "miguel.ferreira@example.com",
        role: "Gestor",
        status: "Activo",
    },
];
let path = location.pathname === "/" ? "/" : location.pathname;
function go(to) {
    history.pushState({}, "", to);
    path = to;
    render();
}
window.addEventListener("popstate", () => {
    path = location.pathname;
    render();
});
function statusClass(s) {
    return s === "Em stock" || s === "Activo"
        ? "status-good"
        : s === "Stock baixo"
          ? "status-warning"
          : "status-muted";
}
function header(title, subtitle, action = "", eyebrow = title) {
    return `<div class="page-header"><div><div class="breadcrumbs">Toolshop&nbsp; › &nbsp;${eyebrow}</div><h1>${title}</h1><p>${subtitle}</p></div><div class="page-header-action">${action}</div></div>`;
}
function btn(label, to, primary = false, icon = "") {
    return `<button class="btn ${primary ? "btn-primary" : ""}" data-go="${to}">${icon}${label}</button>`;
}
function layout(content, active = "/", auth = false) {
    if (auth)
        return `<div class="auth-page"><div class="auth-brand"><div class="brand-mark">▣</div><div class="brand-name">toolshop</div></div>${content}<div class="auth-foot">© 2026 Toolshop · Painel de gestão</div></div>`;
    const nav = [
        ["▦", "Visão geral", "/"],
        ["▤", "Produtos", "/products"],
        ["♙", "Utilizadores", "/users"],
    ];
    return `<div class="app-shell"><aside class="sidebar"><div class="brand"><div class="brand-mark">▣</div><div><div class="brand-name">toolshop</div><div class="brand-sub">PAINEL DE GESTÃO</div></div></div><div class="nav-caption">MENU PRINCIPAL</div><nav>${nav.map(([ic, l, to]) => `<button class="nav-item ${active === to ? "active" : ""}" data-go="${to}"><span class="nav-icon">${ic}</span><span class="nav-label">${l}</span>${to === "/products" ? `<span class="nav-count">${products.length}</span>` : ""}</button>`).join("")}</nav><div class="sidebar-bottom"><div class="divider"></div><button class="nav-item ${active === "/profile" ? "active" : ""}" data-go="/profile"><span class="nav-icon">⚙</span><span class="nav-label">Definições</span></button><button class="nav-item" data-go="/login"><span class="nav-icon">⇥</span><span class="nav-label">Terminar sessão</span></button><div class="sidebar-help"><span>ⓘ</span><div><strong>Precisa de ajuda?</strong><small>Consulte o centro de apoio</small></div></div></div></aside><div class="main-area"><header class="topbar"><div class="global-search"><span class="search-icon">⌕</span><input id="globalSearch" placeholder="Pesquisar produtos, utilizadores..."></div><div class="topbar-right"><button class="icon-btn" title="Notificações">♧</button><div class="divider" style="height:28px;margin:0 5px"></div><div class="avatar">AE</div><div class="top-user"><strong>Elvis </strong><small>Administrador</small></div></div></header><main class="content">${content}</main><footer class="app-footer"><span>© 2026 Toolshop Admin</span><span>Interface demonstrativa · Dados fictícios</span></footer></div></div>`;
}
function dashboard() {
    const stats = [
        ["€", "Vendas totais", "€ 24.580", "+12,8%", "purple"],
        ["▤", "Produtos", "1.284", "+8,2%", "blue"],
        ["♙", "Utilizadores", "356", "+4,6%", "green"],
        ["↗", "Encomendas", "842", "+16,3%", "orange"],
    ];
    return (
        header(
            "Bom dia, Elvis 👋",
            "Aqui está o resumo da actividade da sua loja.",
            btn("＋ Novo produto", "/products/new", true),
            "Visão geral",
        ) +
        `<div class="stats-grid">${stats.map((s) => `<article class="card stat-card"><div class="stat-icon ${s[4]}">${s[0]}</div><div class="stat-label">${s[1]}</div><div class="stat-value-row"><div class="stat-value">${s[2]}</div><span class="positive-chip">${s[3]}</span></div><div class="stat-foot">em relação ao mês passado</div></article>`).join("")}</div><div class="dashboard-grid"><section class="card"><div class="card-body"><div class="section-heading"><div><strong>Produtos recentes</strong><p>Últimos produtos adicionados à loja</p></div>${btn("Ver todos →", "/products")}</div><div>${products
            .slice(0, 5)
            .map(
                (p) =>
                    `<div class="recent-row"><div class="product-emoji small">${p.image}</div><div class="recent-name"><strong>${p.name}</strong><small>${p.sku}</small></div><div class="recent-price">${money(p.price)}</div><span class="status ${statusClass(p.status)}">${p.status}</span></div>`,
            )
            .join(
                "",
            )}</div></div></section><section class="card"><div class="card-body"><div class="section-heading"><div><strong>Stock por categoria</strong><p>Distribuição actual</p></div></div>${[
            ["Ferramentas eléctricas", 42, "#4f46e5"],
            ["Ferramentas manuais", 28, "#0f766e"],
            ["Segurança", 16, "#d97706"],
            ["Organização", 14, "#64748b"],
        ]
            .map(
                (x) =>
                    `<div class="stock-item"><div class="stock-label"><strong>${x[0]}</strong><span class="muted">${x[1]}%</span></div><div class="progress"><span style="width:${x[1]}%;background:${x[2]}"></span></div></div>`,
            )
            .join(
                "",
            )}<div class="low-stock-alert"><span>⚠</span><div><strong>Atenção ao stock</strong><small>3 produtos precisam de reposição.</small></div></div></div></section></div>`
    );
}
function productsPage() {
    return (
        header(
            "Produtos",
            "Gerencie o catálogo, preços e disponibilidade dos seus produtos.",
            btn("＋ Adicionar produto", "/products/new", true),
        ) +
        `<section class="card"><div class="table-toolbar"><div class="search-field" style="width:300px"><span class="search-icon">⌕</span><input id="productSearch" placeholder="Pesquisar por nome ou SKU..."></div><div class="toolbar-filters"><span class="muted">☷</span><select id="categoryFilter"><option>Todas as categorias</option>${[...new Set(products.map((p) => p.category))].map((c) => `<option>${c}</option>`).join("")}</select><select id="statusFilter"><option>Todos os estados</option>${["Em stock", "Stock baixo", "Esgotado"].map((s) => `<option>${s}</option>`).join("")}</select><select id="sortFilter"><option value="">Ordenar</option><option value="price-up">Preço crescente</option><option value="price-down">Preço decrescente</option><option value="name">Nome</option></select></div></div><div class="table-wrap"><table><thead><tr><th>PRODUTO</th><th>SKU</th><th>CATEGORIA</th><th>PREÇO</th><th>STOCK</th><th>ESTADO</th><th></th></tr></thead><tbody id="productsRows"></tbody></table></div><div class="table-bottom"><span id="productCount"></span><div class="pagination"><button class="page-btn active">1</button></div></div></section>`
    );
}
function productRows() {
    let q = ($("#productSearch")?.value || "").toLowerCase(),
        cat = $("#categoryFilter")?.value || "Todas as categorias",
        st = $("#statusFilter")?.value || "Todos os estados",
        sort = $("#sortFilter")?.value || "";
    let list = products.filter(
        (p) =>
            (p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q)) &&
            (cat === "Todas as categorias" || p.category === cat) &&
            (st === "Todos os estados" || p.status === st),
    );
    if (sort === "price-up") list.sort((a, b) => a.price - b.price);
    if (sort === "price-down") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    $("#productsRows").innerHTML =
        list
            .map(
                (p) =>
                    `<tr><td><div class="product-cell"><div class="product-emoji">${p.image}</div><div><strong>${p.name}</strong><small>${p.brand}</small></div></div></td><td>${p.sku}</td><td>${p.category}</td><td><strong style="color:#20243a">${money(p.price)}</strong></td><td>${p.stock} un.</td><td><span class="status ${statusClass(p.status)}">${p.status}</span></td><td><button class="icon-btn" data-go="/products/${p.id}" title="Ver detalhe">•••</button></td></tr>`,
            )
            .join("") ||
        `<tr><td colspan="7"><div class="empty-state">Não foram encontrados produtos.</div></td></tr>`;
    $("#productCount").innerHTML =
        `A mostrar <b>${list.length}</b> de <b>${products.length}</b> produtos`;
}
function detailPage(id) {
    let p = products.find((x) => x.id === Number(id)) || products[0];
    return (
        header(
            p.name,
            `Produto · ${p.sku}`,
            `${btn("← Voltar", "/products")} ${btn("✎ Editar produto", `/products/${p.id}/edit`, true)}`,
        ) +
        `<div class="detail-grid"><section class="card"><div class="card-body"><div class="detail-product-art"><span>${p.image}</span><span class="status ${statusClass(p.status)}">${p.status}</span></div><h2 style="margin:24px 0 0">${p.name}</h2><p class="muted" style="line-height:1.8">${p.description}</p><div style="font-size:30px;font-weight:800;margin-top:24px">${money(p.price)}</div><div class="muted" style="font-size:12px;margin-top:5px">Preço de venda · IVA incluído</div></div></section><section class="card"><div class="card-body"><strong>Informação do produto</strong>${[
            ["SKU", p.sku],
            ["Marca", p.brand],
            ["Categoria", p.category],
            ["Stock disponível", `${p.stock} unidades`],
            ["ID do produto", `#PRD-${String(p.id).padStart(4, "0")}`],
        ]
            .map(
                ([k, v]) =>
                    `<div class="detail-info-row"><span class="muted">${k}</span><strong>${v}</strong></div>`,
            )
            .join(
                "",
            )}<div class="divider"></div><p class="muted" style="font-size:12px;line-height:1.6">Este ecrã utiliza dados demonstrativos. A informação será carregada da API na fase de integração.</p></div></section></div>`
    );
}
function productForm(id) {
    let p = products.find((x) => x.id === Number(id));
    return (
        header(
            p ? "Editar produto" : "Adicionar produto",
            p
                ? "Actualize os dados do produto."
                : "Preencha os campos para adicionar um produto ao catálogo.",
            btn("← Voltar", "/products"),
        ) +
        `<section class="card form-card"><div class="card-body"><strong>Informação geral</strong><p class="muted" style="font-size:12px;margin:7px 0 24px">Os campos assinalados são obrigatórios.</p><form id="productForm"><div class="form-grid">${field("Nome do produto", "name", p?.name || "", "Ex.: Berbequim sem fios")}${field("SKU", "sku", p?.sku || "", "Ex.: TL-001-DR")}${selectField("Marca", "brand", ["ForgePro", "NordWerk", "BuildMate", "SafeLine"], p?.brand || "")}${selectField("Categoria", "category", ["Ferramentas eléctricas", "Ferramentas manuais", "Corte e serra", "Segurança", "Organização"], p?.category || "")}${field("Preço (€)", "price", p?.price ?? "", "", "number")}${field("Quantidade em stock", "stock", p?.stock ?? "", "", "number")}${field("Descrição", "description", p?.description || "", "Descrição do produto", "textarea")}</div><div class="form-actions"><button type="button" class="btn" data-go="/products">Cancelar</button><button class="btn btn-primary" type="submit">▣ Guardar produto</button></div></form></div></section>`
    );
}
function field(label, name, value, placeholder = "", type = "text") {
    return `<div class="field ${name === "description" ? "full-width" : ""}"><label>${label} *</label>${type === "textarea" ? `<textarea name="${name}" placeholder="${placeholder}" required>${value}</textarea>` : `<input name="${name}" type="${type}" value="${String(value).replaceAll('"', "&quot;")}" placeholder="${placeholder}" required ${type === "number" ? 'min="0" step="0.01"' : ""}>`}</div>`;
}
function selectField(label, name, opts, value) {
    return `<div class="field"><label>${label} *</label><select name="${name}" required><option value="">Seleccionar...</option>${opts.map((o) => `<option ${o === value ? "selected" : ""}>${o}</option>`).join("")}</select></div>`;
}
function usersPage() {
    return (
        header(
            "Utilizadores",
            "Consulte e administre os utilizadores e as respectivas permissões.",
            `<button class="btn btn-primary" data-action="add-user">＋ Adicionar utilizador</button>`,
        ) +
        `<section class="card"><div class="table-toolbar"><div class="search-field" style="width:320px"><span class="search-icon">⌕</span><input id="usersSearch" placeholder="Pesquisar utilizadores..."></div><span class="muted" id="usersCount">${users.length} utilizadores</span></div><div class="table-wrap"><table><thead><tr><th>UTILIZADOR</th><th>PERFIL</th><th>ESTADO</th><th></th></tr></thead><tbody id="usersRows"></tbody></table></div><div class="table-bottom">A mostrar <b>${users.length}</b> utilizadores</div></section>`
    );
}
function userRows() {
    let q = ($("#usersSearch")?.value || "").toLowerCase(),
        list = users.filter(
            (u) =>
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q),
        );
    $("#usersRows").innerHTML =
        list
            .map(
                (u) =>
                    `<tr><td><div class="product-cell"><div class="avatar">${initials(u.name)}</div><div><strong>${u.name}</strong><small>${u.email}</small></div></div></td><td><span class="role-chip">${u.role}</span></td><td><span class="status ${statusClass(u.status)}">${u.status}</span></td><td style="text-align:right"><button class="icon-btn" data-action="user-actions" data-id="${u.id}">•••</button></td></tr>`,
            )
            .join("") ||
        `<tr><td colspan="4"><div class="empty-state">Não foram encontrados utilizadores.</div></td></tr>`;
    $("#usersCount").textContent = `${list.length} utilizadores`;
}
function profilePage() {
    return (
        header("O meu perfil", "Consulte e actualize os seus dados pessoais.") +
        `<div class="profile-grid"><section class="card"><div class="card-body"><div class="profile-hero"><div class="avatar">AE</div><div><strong>Elvis </strong><small>Administrador · Desde Outubro de 2026</small></div></div><div class="divider"></div><strong>Dados pessoais</strong><form id="profileForm"><div class="form-grid" style="margin-top:20px">${field("Nome completo", "name", "Elvis")}${field("Email", "email", "abilio.epalanga@example.com", "", "email")}${field("Telefone", "phone", "+351 912 345 678")}${field("Cidade", "city", "Porto, Portugal")}</div><div class="form-actions"><button class="btn btn-primary">✎ Guardar alterações</button></div></form></div></section><section class="card"><div class="card-body"><strong>Segurança da conta</strong><p class="muted" style="font-size:12px;line-height:1.7">Mantenha os seus dados de acesso actualizados para proteger a sua conta.</p><div class="divider"></div><strong style="font-size:13px">Palavra-passe</strong><p class="muted" style="font-size:12px">Última alteração: nunca</p><button class="btn" style="width:100%" data-action="password">Alterar palavra-passe</button></div></section></div>`
    );
}
function authPage(register = false) {
    return layout(
        `<section class="auth-card"><h2>${register ? "Criar conta" : "Bem-vindo de volta"}</h2><p>${register ? "Preencha os dados para começar." : "Introduza os seus dados para aceder ao painel."}</p><form id="authForm">${register ? field("Nome completo", "name", "", "Nome completo") : ""}${field("Email", "email", register ? "" : "admin@toolshop.pt", "", "email")}${field("Palavra-passe", "password", "", "", "password")}${!register ? '<label style="display:flex;gap:8px;align-items:center;font-size:12px;margin:12px 0 18px"><input type="checkbox"> Manter sessão iniciada</label>' : ""}<button class="btn btn-primary" style="width:100%;margin-top:12px" type="submit">${register ? "Criar conta" : "Entrar"}</button></form><p style="text-align:center;margin-top:22px">${register ? "Já tem uma conta? " : "Ainda não tem conta? "}<a class="auth-link" href="${register ? "/login" : "/register"}" data-go="${register ? "/login" : "/register"}">${register ? "Iniciar sessão" : "Criar conta"}</a></p></section>`,
        "",
        true,
    );
}
function render() {
    path = location.pathname;
    let active = path.startsWith("/products")
        ? "/products"
        : path === "/users"
          ? "/users"
          : path === "/profile"
            ? "/profile"
            : "/";
    let content;
    if (path === "/login" || path === "/register") {
        $("#app").innerHTML = authPage(path === "/register");
        wire();
        return;
    }
    if (path === "/products") content = productsPage();
    else if (path === "/products/new") content = productForm();
    else if (path.match(/^\/products\/\d+\/edit$/))
        content = productForm(path.split("/")[2]);
    else if (path.match(/^\/products\/\d+$/))
        content = detailPage(path.split("/")[2]);
    else if (path === "/users") content = usersPage();
    else if (path === "/profile") content = profilePage();
    else content = dashboard();
    $("#app").innerHTML = layout(content, active);
    wire();
    if (path === "/products") productRows();
    if (path === "/users") userRows();
}
function toast(msg) {
    let old = $(".toast");
    if (old) old.remove();
    let t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2800);
}
function wire() {
    $$("[data-go]").forEach((el) =>
        el.addEventListener("click", (e) => {
            e.preventDefault();
            go(el.dataset.go);
        }),
    );
    $("#globalSearch")?.addEventListener("input", (e) => {
        let v = e.target.value;
        if (path === "/products") {
            $("#productSearch").value = v;
            productRows();
        } else if (path === "/users") {
            $("#usersSearch").value = v;
            userRows();
        }
    });
    $("#productSearch")?.addEventListener("input", productRows);
    $("#categoryFilter")?.addEventListener("change", productRows);
    $("#statusFilter")?.addEventListener("change", productRows);
    $("#sortFilter")?.addEventListener("change", productRows);
    $("#usersSearch")?.addEventListener("input", userRows);
    $("#productForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        let data = Object.fromEntries(new FormData(e.target));
        let stock = Number(data.stock),
            id = path.includes("/edit")
                ? Number(path.split("/")[2])
                : Math.max(...products.map((p) => p.id)) + 1;
        let p = {
            id,
            ...data,
            price: Number(data.price),
            stock,
            status:
                stock === 0
                    ? "Esgotado"
                    : stock < 10
                      ? "Stock baixo"
                      : "Em stock",
            image: path.includes("/edit")
                ? products.find((x) => x.id === id).image
                : "📦",
        };
        let existing = products.findIndex((x) => x.id === id);
        if (existing >= 0) products[existing] = p;
        else products.unshift(p);
        toast("Produto guardado (dados locais).");
        go("/products");
    });
    $("#profileForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        toast("Perfil actualizado (demonstração).");
    });
    $("#authForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        toast("Autenticação demonstrativa — API ainda não ligada.");
        if (path === "/login") go("/");
    });
    $$("[data-action]").forEach((el) =>
        el.addEventListener("click", () => {
            if (el.dataset.action === "add-user") {
                let name = prompt("Nome do utilizador:");
                if (name) {
                    let email = prompt("Email:");
                    if (email) {
                        users.push({
                            id: Math.max(...users.map((u) => u.id)) + 1,
                            name,
                            email,
                            role: "Utilizador",
                            status: "Activo",
                        });
                        userRows();
                        toast("Utilizador adicionado localmente.");
                    }
                }
            } else if (el.dataset.action === "user-actions") {
                let u = users.find((x) => x.id === Number(el.dataset.id));
                if (u && confirm(`Alterar o estado de ${u.name}?`)) {
                    u.status = u.status === "Activo" ? "Inactivo" : "Activo";
                    userRows();
                    toast("Estado actualizado.");
                }
            } else if (el.dataset.action === "password")
                toast("Alteração de palavra-passe demonstrativa.");
        }),
    );
}
render();
