// Bitácora de Migración v2
const form = document.getElementById("migracionForm");
const history = document.getElementById("history");
const searchInput = document.getElementById("searchInput");
const exportBtn = document.getElementById("exportExcel");
const importBtn = document.getElementById("importExcel");
const fileInput = document.getElementById("fileInput");

let records = JSON.parse(localStorage.getItem("migracionBitacora")) || [];

function guardar() {
  localStorage.setItem("migracionBitacora", JSON.stringify(records));
}

function render() {
  history.innerHTML = "";
  records.forEach((rec, idx) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
      <p><strong>📅 Fecha:</strong> ${rec.fecha}</p>
      <p><strong>📌 Sección:</strong> ${rec.seccion}</p>
      <p><strong>📊 Estado:</strong> ${rec.estado}</p>
      <p><strong>✅ Completado:</strong> ${rec.completado}</p>
      <p><strong>🌍 Ambiente:</strong> ${rec.ambiente}</p>
      <p><strong>📝 Comentarios:</strong> ${rec.comentarios}</p>
      <button class="delete-btn" data-idx="${idx}">🗑 Eliminar</button>
    `;
    history.appendChild(card);
  });
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const rec = {
    fecha: document.getElementById("fecha").value,
    seccion: document.getElementById("seccion").value,
    estado: document.getElementById("estado").value,
    completado: document.getElementById("completado").value,
    ambiente: document.getElementById("ambiente").value,
    comentarios: document.getElementById("comentarios").value
  };
  records.push(rec);
  guardar();
  render();
  form.reset();
});

history.addEventListener("click", e => {
  if (e.target.classList.contains("delete-btn")) {
    const idx = e.target.getAttribute("data-idx");
    records.splice(idx, 1);
    guardar();
    render();
  }
});

searchInput.addEventListener("input", () => {
  const term = searchInput.value.toLowerCase();
  document.querySelectorAll(".card").forEach(c => {
    c.style.display = c.innerText.toLowerCase().includes(term) ? "block" : "none";
  });
});

// Exportar Excel
exportBtn.addEventListener("click", () => {
  const data = [
    ["Fecha","Sección","Estado","Completado %","Ambiente","Comentarios"],
    ...records.map(r => [r.fecha,r.seccion,r.estado,r.completado,r.ambiente,r.comentarios])
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "Migracion");
  XLSX.writeFile(wb, "migracion_bitacora.xlsx");
});

// Importar Excel
importBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", e => {
  const f = e.target.files[0];
  const reader = new FileReader();
  reader.onload = ev => {
    const data = new Uint8Array(ev.target.result);
    const wb = XLSX.read(data, {type:"array"});
    const first = wb.SheetNames[0];
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[first], {header:1});
    const rows = aoa.slice(1);
    rows.forEach(r => {
      records.push({
        fecha: r[0] || "",
        seccion: r[1] || "",
        estado: r[2] || "",
        completado: r[3] || "",
        ambiente: r[4] || "",
        comentarios: r[5] || ""
      });
    });
    guardar();
    render();
  };
  reader.readAsArrayBuffer(f);
});

render();
