// Katalogoaren kudeaketa (bezeroa ⇒ API): POST/PUT multipart, PATCH JSON, DELETE.
const taula = document.getElementById("itemak");
const mezua = document.getElementById("mezua");
const iragazkiak = document.getElementById("iragazkiak");
const formAtala = document.getElementById("formularioa-atala");
const form = document.getElementById("item-formularioa");
const formErroreak = document.getElementById("formularioa-erroreak");
const EREMUAK = ["izena", "abizena", "taldea", "denboraldia", "posizioa", "adina", "nazionalitatea",
  "jaiotzeData", "jaiotzeLekua", "jaiotzeHerrialdea", "altuera", "pisua", "partidak", "golak",
  "asistentziak", "minutuak", "hamaikakoa", "tiroak", "txartelHoriak", "txartelGorriak", "paseak",
  "paseGiltzarriak", "faltak"];
const iradokiBotoia = document.getElementById("iradoki-botoia");
const iradokiMezua = document.getElementById("iradoki-mezua");
let itemak = [];

const ihes = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function api(bidea, aukerak = {}, oinarria = "/api/items") {
  const erantzuna = await fetch(`${oinarria}${bidea}`, aukerak);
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
    const { data } = await api(`?${parametroak}`);
    itemak = data;
    mezua.textContent = `${data.length} jokalari`;
    taula.innerHTML = data.map(i => `
      <tr data-id="${i._id}">
        <td><img src="${ihes(i.irudia)}" alt="" loading="lazy"></td>
        <td>${ihes(i.izena)} ${ihes(i.abizena)}</td>
        <td>${ihes(i.taldea)}</td>
        <td>${ihes(i.posizioa)}</td>
        <td>${i.golak}</td>
        <td><small>${ihes(i.apiId)}</small></td>
        <td>
          <button class="txikia" data-ekintza="editatu">Editatu</button>
          <button class="txikia arriskua" data-ekintza="ezabatu">Ezabatu</button>
        </td>
      </tr>`).join("");
  } catch (err) {
    mezua.textContent = `❌ ${err.message}`;
  }
}

// Itemaren balioa, formularioan jartzeko moduan (data: UUUU-HH-EE)
function eremuBalioa(item, eremua) {
  const balioa = String(item[eremua] ?? "");
  if (eremua === "jaiotzeData") return balioa.slice(0, 10);
  return balioa;
}

function irekiFormularioa(item) {
  form.reset();   // form.elements.X: form.id formularioaren beraren propietatea da
  formErroreak.textContent = "";
  form.elements.id.value = item?._id || "";
  if (item) {
    EREMUAK.forEach(eremua => {
      form.elements[eremua].value = eremuBalioa(item, eremua);
    });
  }
  form.elements.lesionatuta.checked = Boolean(item?.lesionatuta);
  form.elements.irudia.required = !item;
  iradokiBotoia.hidden = Boolean(item);
  iradokiMezua.textContent = "";
  document.getElementById("irudi-oharra").textContent = item ? "(irudi berria aukeratuz gero, PUT: dena ordezkatzen da)" : "*";
  document.getElementById("formularioa-titulua").textContent = item ? `Editatu: ${item.izena} ${item.abizena || ""}` : "Jokalari berria";
  formAtala.hidden = false;
  formAtala.scrollIntoView({ behavior: "smooth" });
}

taula.addEventListener("click", async (e) => {
  const botoia = e.target.closest("button[data-ekintza]");
  if (!botoia) return;
  const item = itemak.find(i => i._id === botoia.closest("tr").dataset.id);
  if (botoia.dataset.ekintza === "editatu") return irekiFormularioa(item);
  if (!confirm(`Ziur ${item.izena} ${item.abizena || ""} ezabatu nahi duzula? Bildumetatik ere desagertuko da.`)) return;
  try {
    const { data } = await api(`/${item._id}`, { method: "DELETE" });
    await kargatuZerrenda();
    mezua.textContent = `🗑️ Ezabatuta (${data.deletedUserItems} bildumetatik ere bai)`;
  } catch (err) {
    mezua.textContent = `❌ ${err.message}`;
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = form.elements.id.value;
  const irudiBerria = form.elements.irudia.files.length > 0;
  try {
    if (!id || irudiBerria) {
      // POST (berria) edo PUT (dena ordezkatu, irudia barne): multipart/form-data
      const datuak = new FormData(form);
      datuak.delete("id");
      EREMUAK.forEach(eremua => {
        if (datuak.get(eremua) === "") datuak.delete(eremua);
      });
      await api(id ? `/${id}` : "", { method: id ? "PUT" : "POST", body: datuak });
    } else {
      // PATCH: irudirik gabe, aldatutako eremuak bakarrik, JSON gisa
      const item = itemak.find(i => i._id === id);
      const aldaketak = {};
      EREMUAK.forEach(eremua => {
        const balioa = form.elements[eremua].value;
        if (balioa !== eremuBalioa(item, eremua)) aldaketak[eremua] = balioa;
      });
      const lesionatuta = form.elements.lesionatuta.checked;
      if (lesionatuta !== Boolean(item.lesionatuta)) aldaketak.lesionatuta = lesionatuta;
      await api(`/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aldaketak)
      });
    }
    formAtala.hidden = true;
    await kargatuZerrenda();
    mezua.textContent = id ? "✅ Jokalaria eguneratuta" : "✅ Jokalaria sortuta";
  } catch (err) {
    formErroreak.textContent = err.message;
  }
});

// AAren proposamenak: hutsik dauden eremuak bete, administratzaileak berrikusteko
iradokiBotoia.addEventListener("click", async () => {
  const izena = `${form.elements.izena.value} ${form.elements.abizena.value}`.trim();
  iradokiBotoia.disabled = true;
  iradokiMezua.textContent = "Galdetzen...";
  try {
    const { data } = await api("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ izena })
    }, "/api/iradokizunak");
    Object.entries(data).forEach(([eremua, balioa]) => {
      // izen osoa "Izena" eremuan idatzi bada, AAk izena eta abizena banatzen ditu
      if (eremua === "izena" || !form.elements[eremua].value) form.elements[eremua].value = balioa;
    });
    iradokiMezua.textContent = Object.keys(data).length
      ? "Beteta. Berrikusi datuak gorde aurretik: AAk huts egin dezake."
      : "AAk ez du jokalari hori ezagutzen.";
  } catch (err) {
    iradokiMezua.textContent = err.message;
  } finally {
    iradokiBotoia.disabled = false;
  }
});

iragazkiak.addEventListener("submit", (e) => { e.preventDefault(); kargatuZerrenda(); });
document.getElementById("berria-botoia").addEventListener("click", () => irekiFormularioa(null));
document.getElementById("utzi-botoia").addEventListener("click", () => { formAtala.hidden = true; });

kargatuZerrenda();
