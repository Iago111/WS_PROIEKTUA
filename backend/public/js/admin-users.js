// Admin panela (bezeroa ⇒ API): eragiketa guztiak /api/users bidez.
const taula = document.getElementById("erabiltzaileak");
const mezua = document.getElementById("mezua");
const iragazkiak = document.getElementById("iragazkiak");
const formAtala = document.getElementById("formularioa-atala");
const form = document.getElementById("erabiltzaile-formularioa");
const formErroreak = document.getElementById("formularioa-erroreak");
const bildumaAtala = document.getElementById("bilduma-atala");

const ihes = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function api(bidea, aukerak = {}) {
  const erantzuna = await fetch(`/api/users${bidea}`, {
    ...aukerak,
    headers: aukerak.body ? { "Content-Type": "application/json" } : {}
  });
  if (erantzuna.status === 401) window.location.href = "/login";
  const json = await erantzuna.json();
  if (!json.success) {
    const xehetasunak = Array.isArray(json.error.details) ? json.error.details.map(d => d.msg).join(", ") : "";
    throw new Error(`${json.error.message}${xehetasunak ? ": " + xehetasunak : ""}`);
  }
  return json;
}

async function kargatuZerrenda() {
  const parametroak = new URLSearchParams([...new FormData(iragazkiak)].filter(([, v]) => v));
  try {
    const { data, message } = await api(`?${parametroak}`);
    mezua.textContent = message;
    taula.innerHTML = data.map(u => `
      <tr data-id="${u._id}">
        <td>${ihes(u.name)} ${ihes(u.lastName)}</td>
        <td>${ihes(u.email)}</td>
        <td>${u.role}</td>
        <td>${new Date(u.createdAt).toLocaleDateString("eu-ES")}</td>
        <td>
          <button class="txikia" data-ekintza="bilduma">Bilduma</button>
          <button class="txikia" data-ekintza="editatu">Editatu</button>
          ${u._id === NIRE_ID ? "" : '<button class="txikia arriskua" data-ekintza="ezabatu">Ezabatu</button>'}
        </td>
      </tr>`).join("");
    taula._erabiltzaileak = data;
  } catch (err) {
    mezua.textContent = `❌ ${err.message}`;
  }
}

function irekiFormularioa(u) {
  form.reset();   // form.elements.X: form.id eta form.name formularioaren beraren propietateak dira
  formErroreak.textContent = "";
  form.elements.id.value = u?._id || "";
  form.elements.name.value = u?.name || "";
  form.elements.lastName.value = u?.lastName || "";
  form.elements.email.value = u?.email || "";
  form.elements.role.value = u?.role || "user";
  form.elements.password.required = !u;   // sortzean derrigorrezkoa, editatzean aukerakoa
  document.getElementById("pasahitz-oharra").textContent = u ? "(hutsik utzi ez aldatzeko)" : "";
  document.getElementById("formularioa-titulua").textContent = u ? `Editatu: ${u.name} ${u.lastName}` : "Erabiltzaile berria";
  formAtala.hidden = false;
  formAtala.scrollIntoView({ behavior: "smooth" });
}

async function erakutsiBilduma(id) {
  const { data } = await api(`/${id}`);
  document.getElementById("bilduma-titulua").textContent = `${data.user.name} ${data.user.lastName}: ${data.bilduma.length} kromo`;
  document.getElementById("bilduma").innerHTML = data.bilduma.map(ui => `
    <tr>
      <td><img src="${ihes(ui.item?.irudia)}" alt=""></td>
      <td>${ihes(ui.item?.izena)} ${ihes(ui.item?.abizena)}</td>
      <td>${ihes(ui.item?.taldea)}</td>
      <td>${"★".repeat(ui.rating || 0)}</td>
      <td>${ihes(ui.comment)}</td>
      <td>${new Date(ui.dateSaved).toLocaleDateString("eu-ES")}</td>
    </tr>`).join("") || '<tr><td colspan="6">Bilduma hutsik dago.</td></tr>';
  bildumaAtala.hidden = false;
  bildumaAtala.scrollIntoView({ behavior: "smooth" });
}

taula.addEventListener("click", async (e) => {
  const botoia = e.target.closest("button[data-ekintza]");
  if (!botoia) return;
  const id = botoia.closest("tr").dataset.id;
  const u = taula._erabiltzaileak.find(x => x._id === id);
  try {
    if (botoia.dataset.ekintza === "bilduma") await erakutsiBilduma(id);
    if (botoia.dataset.ekintza === "editatu") irekiFormularioa(u);
    if (botoia.dataset.ekintza === "ezabatu") {
      if (!confirm(`Ziur ${u.email} eta bere bilduma ezabatu nahi dituzula?`)) return;
      const { data } = await api(`/${id}`, { method: "DELETE" });
      mezua.textContent = `🗑️ Ezabatuta (${data.ezabatutakoKromoak} kromo ere bai)`;
      bildumaAtala.hidden = true;
      await kargatuZerrenda();
    }
  } catch (err) {
    mezua.textContent = `❌ ${err.message}`;
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const datuak = Object.fromEntries(new FormData(form));
  const id = datuak.id;
  delete datuak.id;
  if (!datuak.password) delete datuak.password;
  try {
    await api(id ? `/${id}` : "", { method: id ? "PUT" : "POST", body: JSON.stringify(datuak) });
    formAtala.hidden = true;
    await kargatuZerrenda();
    mezua.textContent = id ? "✅ Erabiltzailea eguneratuta" : "✅ Erabiltzailea sortuta";
  } catch (err) {
    formErroreak.textContent = err.message;
  }
});

iragazkiak.addEventListener("submit", (e) => { e.preventDefault(); kargatuZerrenda(); });
document.getElementById("berria-botoia").addEventListener("click", () => irekiFormularioa(null));
document.getElementById("utzi-botoia").addEventListener("click", () => { formAtala.hidden = true; });

kargatuZerrenda();
