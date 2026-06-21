const STORAGE_KEY = "tareas_js";

let tareas = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let nextId  = tareas.length ? Math.max(...tareas.map(t => t.id)) + 1 : 1;
let filtroActual = "todas";
let idEditando   = null;

const form             = document.getElementById("formTarea");
const inputTarea       = document.getElementById("inputTarea");
const selectPrioridad  = document.getElementById("prioridad");
const listaTareas      = document.getElementById("listaTareas");
const contador         = document.getElementById("contador");
const limpiarBtn       = document.getElementById("limpiarCompletadas");
const modal            = document.getElementById("modalEditar");
const editarTexto      = document.getElementById("editarTexto");
const editarPrioridad  = document.getElementById("editarPrioridad");
const guardarEdicion   = document.getElementById("guardarEdicion");
const cancelarEdicion  = document.getElementById("cancelarEdicion");

function guardar() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tareas));
}

function tareasFiltradas() {
  if (filtroActual === "pendientes")  return tareas.filter(t => !t.completada);
  if (filtroActual === "completadas") return tareas.filter(t =>  t.completada);
  return tareas;
}

function renderizar() {
  listaTareas.innerHTML = "";
  const lista = tareasFiltradas();

  if (lista.length === 0) {
    listaTareas.innerHTML = '<p style="text-align:center;color:#a0aec0;padding:20px;">Sin tareas aquí.</p>';
  } else {
    lista.forEach(t => {
      const li = document.createElement("li");
      li.className = `tarea${t.completada ? " completada" : ""}`;
      li.dataset.id = t.id;
      li.innerHTML = `
        <input type="checkbox" ${t.completada ? "checked" : ""} title="Completar">
        <span class="texto">${escapeHtml(t.texto)}</span>
        <span class="badge ${t.prioridad}">${t.prioridad}</span>
        <div class="acciones">
          <button class="btn-icon btn-editar" title="Editar">✏️</button>
          <button class="btn-icon btn-eliminar" title="Eliminar">🗑️</button>
        </div>
      `;
      listaTareas.appendChild(li);
    });
  }

  const pendientes = tareas.filter(t => !t.completada).length;
  contador.textContent = `${pendientes} tarea${pendientes !== 1 ? "s" : ""} pendiente${pendientes !== 1 ? "s" : ""}`;
}

function escapeHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

// Crear tarea
form.addEventListener("submit", e => {
  e.preventDefault();
  const texto = inputTarea.value.trim();
  if (!texto) return;
  tareas.push({ id: nextId++, texto, prioridad: selectPrioridad.value, completada: false });
  guardar();
  renderizar();
  inputTarea.value = "";
  inputTarea.focus();
});

// Eventos en la lista (completar / editar / eliminar)
listaTareas.addEventListener("click", e => {
  const li = e.target.closest(".tarea");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.type === "checkbox") {
    const t = tareas.find(t => t.id === id);
    t.completada = e.target.checked;
    guardar();
    renderizar();
  }

  if (e.target.classList.contains("btn-editar")) {
    const t = tareas.find(t => t.id === id);
    idEditando = id;
    editarTexto.value          = t.texto;
    editarPrioridad.value      = t.prioridad;
    modal.classList.add("activo");
    editarTexto.focus();
  }

  if (e.target.classList.contains("btn-eliminar")) {
    tareas = tareas.filter(t => t.id !== id);
    guardar();
    renderizar();
  }
});

// Guardar edición
guardarEdicion.addEventListener("click", () => {
  const texto = editarTexto.value.trim();
  if (!texto) return;
  const t = tareas.find(t => t.id === idEditando);
  t.texto    = texto;
  t.prioridad = editarPrioridad.value;
  guardar();
  renderizar();
  cerrarModal();
});

cancelarEdicion.addEventListener("click", cerrarModal);
modal.addEventListener("click", e => { if (e.target === modal) cerrarModal(); });

function cerrarModal() {
  modal.classList.remove("activo");
  idEditando = null;
}

// Filtros
document.querySelectorAll(".filtro").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach(b => b.classList.remove("activo"));
    btn.classList.add("activo");
    filtroActual = btn.dataset.filtro;
    renderizar();
  });
});

// Limpiar completadas
limpiarBtn.addEventListener("click", () => {
  tareas = tareas.filter(t => !t.completada);
  guardar();
  renderizar();
});

renderizar();
