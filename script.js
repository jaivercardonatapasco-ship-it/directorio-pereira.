// Datos iniciales de técnicos en Pereira
const tecnicosBase = [
  {
    id: 1,
    nombre: "Jorge Hernán Restrepo",
    categoria: "plomeria",
    telefono: "3104567890",
    barrio: "Álamos / Circunvalar",
    descripcion: "Detección de fugas, destape de cañerías con sonda eléctrica e instalación de grifería.",
    verificado: true
  },
  {
    id: 2,
    nombre: "Andrés Felipe Giraldo",
    categoria: "electricidad",
    telefono: "3129876543",
    barrio: "Cuba / El Jardín",
    descripcion: "Cortocircuitos, cambio de breakers, cableado estructurado e iluminación LED.",
    verificado: true
  },
  {
    id: 3,
    nombre: "Cerrajería Express Eje",
    categoria: "cerrajeria",
    telefono: "3152345678",
    barrio: "Centro / Dosquebradas",
    descripcion: "Apertura de puertas residenciales y vehículos 24 horas, cambio de guardas de seguridad.",
    verificado: true
  },
  {
    id: 4,
    nombre: "Luis Eduardo Montoya",
    categoria: "reparaciones",
    telefono: "3208765432",
    barrio: "Pinares / Cerritos",
    descripcion: "Instalación de soportes de TV, drywall, pintura y arreglos locativos generales.",
    verificado: true
  }
];

// Estado global persistente
let tecnicos = JSON.parse(localStorage.getItem("servicios_home_tecnicos")) || tecnicosBase;
let sesionActual = JSON.parse(localStorage.getItem("servicios_home_sesion")) || null;
let categoriaActual = "todos";
let rolSeleccionadoLogin = "usuario";

// Referencias al DOM
const gridTecnicos = document.getElementById("grid-tecnicos");
const inputBusqueda = document.getElementById("input-busqueda");
const botonesCategoria = document.querySelectorAll(".btn-cat");
const navAcciones = document.getElementById("nav-acciones");
const bannerAdmin = document.getElementById("banner-admin");

// Modales y Formularios
const modalLogin = document.getElementById("modal-login");
const modalRegistro = document.getElementById("modal-registro");
const formLogin = document.getElementById("form-login");
const formTecnico = document.getElementById("form-tecnico");
const tabsRol = document.querySelectorAll(".tab-btn");
const pistaAdmin = document.getElementById("pista-admin");

// --- GESTIÓN DE SESIÓN (LOGIN / LOGOUT) ---
function actualizarInterfazSesion() {
  if (sesionActual) {
    const iconoRol = sesionActual.rol === "admin" ? "🛡️ Admin:" : "👤";
    navAcciones.innerHTML = `
      <div class="usuario-pill">
        <span>${iconoRol} <strong>${sesionActual.nombre}</strong></span>
        <button id="btn-cerrar-sesion" class="btn-salir">Salir</button>
      </div>
    `;

    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
      sesionActual = null;
      localStorage.removeItem("servicios_home_sesion");
      actualizarInterfazSesion();
      renderizarTecnicos();
    });

    if (sesionActual.rol === "admin") {
      bannerAdmin.classList.remove("oculto");
    } else {
      bannerAdmin.classList.add("oculto");
    }
  } else {
    navAcciones.innerHTML = `<button id="btn-abrir-login" class="btn-login">Iniciar Sesión</button>`;
    bannerAdmin.classList.add("oculto");
    document.getElementById("btn-abrir-login").addEventListener("click", () => {
      modalLogin.classList.remove("oculto");
    });
  }
}

// Cambio de pestaña Usuario / Administrador en el Login
tabsRol.forEach(tab => {
  tab.addEventListener("click", () => {
    tabsRol.forEach(t => t.classList.remove("activo"));
    tab.classList.add("activo");
    rolSeleccionadoLogin = tab.dataset.rol;

    if (rolSeleccionadoLogin === "admin") {
      pistaAdmin.classList.remove("oculto");
    } else {
      pistaAdmin.classList.add("oculto");
    }
  });
});

// Procesar Inicio de Sesión
formLogin.addEventListener("submit", (e) => {
  e.preventDefault();
  const usuario = document.getElementById("login-usuario").value.trim();
  const pass = document.getElementById("login-pass").value.trim();

  if (rolSeleccionadoLogin === "admin") {
    if (usuario.toLowerCase() === "admin" && pass === "1234") {
      sesionActual = { nombre: "Administrador", rol: "admin" };
    } else {
      alert("Credenciales de administrador incorrectas. Usa usuario: admin / clave: 1234");
      return;
    }
  } else {
    sesionActual = { nombre: usuario, rol: "usuario" };
  }

  localStorage.setItem("servicios_home_sesion", JSON.stringify(sesionActual));
  formLogin.reset();
  modalLogin.classList.add("oculto");
  actualizarInterfazSesion();
  renderizarTecnicos();
});

// --- FUNCIONES DEL DIRECTORIO ---
function generarEnlaceWhatsApp(tecnico) {
  const saludoUsuario = sesionActual && sesionActual.rol === "usuario" 
    ? `Hola ${tecnico.nombre}, soy ${sesionActual.nombre}. Vi` 
    : `Hola ${tecnico.nombre}, vi`;
  const mensaje = `${saludoUsuario} tu perfil en Servicios Home Pereira y necesito ayuda con un servicio de ${tecnico.categoria}.`;
  return `https://wa.me/57${tecnico.telefono}?text=${encodeURIComponent(mensaje)}`;
}

function renderizarTecnicos() {
  const textoFiltro = inputBusqueda.value.toLowerCase().trim();
  gridTecnicos.innerHTML = "";

  const filtrados = tecnicos.filter(t => {
    const coincideCategoria = categoriaActual === "todos" || t.categoria === categoriaActual;
    const coincideTexto = t.nombre.toLowerCase().includes(textoFiltro) || 
                          t.barrio.toLowerCase().includes(textoFiltro) ||
                          t.descripcion.toLowerCase().includes(textoFiltro);
    return coincideCategoria && coincideTexto;
  });

  if (filtrados.length === 0) {
    gridTecnicos.innerHTML = `<p style="color: #94a3b8; grid-column: 1/-1; text-align: center; padding: 2rem;">No se encontraron técnicos con esos criterios.</p>`;
    return;
  }

  const esAdmin = sesionActual && sesionActual.rol === "admin";

  filtrados.forEach(tecnico => {
    const card = document.createElement("article");
    card.className = "tarjeta";

    const badgeEstado = tecnico.verificado 
      ? `<span class="badge-verificado">✔ Verificado</span>` 
      : `<span class="badge-pendiente">⏳ Pendiente</span>`;

    const controlesAdminHTML = esAdmin ? `
      <div class="admin-controles">
        ${!tecnico.verificado ? `<button class="btn-admin-aprobar" onclick="aprobarTecnico(${tecnico.id})">✔ Verificar</button>` : ""}
        <button class="btn-admin-eliminar" onclick="eliminarTecnico(${tecnico.id})">🗑️ Eliminar</button>
      </div>
    ` : "";

    card.innerHTML = `
      <div>
        <div class="tarjeta-header">
          <span class="badge-cat">${tecnico.categoria}</span>
          ${badgeEstado}
        </div>
        <h3>${tecnico.nombre}</h3>
        <p class="barrio">📍 ${tecnico.barrio}</p>
        <p class="desc">${tecnico.descripcion}</p>
      </div>
      <div>
        <a href="${generarEnlaceWhatsApp(tecnico)}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
          💬 Contactar por WhatsApp
        </a>
        ${controlesAdminHTML}
      </div>
    `;

    gridTecnicos.appendChild(card);
  });
}

// Funciones globales para botones del Administrador
window.aprobarTecnico = function(id) {
  tecnicos = tecnicos.map(t => t.id === id ? { ...t, verificado: true } : t);
  localStorage.setItem("servicios_home_tecnicos", JSON.stringify(tecnicos));
  renderizarTecnicos();
};

window.eliminarTecnico = function(id) {
  if (confirm("¿Seguro que deseas eliminar este técnico del directorio?")) {
    tecnicos = tecnicos.filter(t => t.id !== id);
    localStorage.setItem("servicios_home_tecnicos", JSON.stringify(tecnicos));
    renderizarTecnicos();
  }
};

// Filtros por categoría y búsqueda
botonesCategoria.forEach(btn => {
  btn.addEventListener("click", () => {
    botonesCategoria.forEach(b => b.classList.remove("activo"));
    btn.classList.add("activo");
    categoriaActual = btn.dataset.categoria;
    renderizarTecnicos();
  });
});

inputBusqueda.addEventListener("input", renderizarTecnicos);

// Abrir y cerrar modales
document.getElementById("btn-abrir-modal").addEventListener("click", () => {
  modalRegistro.classList.remove("oculto");
});

document.querySelectorAll(".cerrar").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.cerrar).classList.add("oculto");
  });
});

window.addEventListener("click", (e) => {
  if (e.target === modalLogin) modalLogin.classList.add("oculto");
  if (e.target === modalRegistro) modalRegistro.classList.add("oculto");
});

// Registro de nuevo técnico
formTecnico.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value.trim();
  const categoria = document.getElementById("categoria").value;
  const telefono = document.getElementById("telefono").value.trim();
  const barrio = document.getElementById("barrio").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();

  if (!/^\d{10}$/.test(telefono)) {
    alert("Ingresa un número de celular colombiano válido de 10 dígitos.");
    return;
  }

  const nuevoTecnico = {
    id: Date.now(),
    nombre,
    categoria,
    telefono,
    barrio,
    descripcion,
    verificado: false
  };

  tecnicos.unshift(nuevoTecnico);
  localStorage.setItem("servicios_home_tecnicos", JSON.stringify(tecnicos));

  formTecnico.reset();
  modalRegistro.classList.add("oculto");
  renderizarTecnicos();
});

// Inicializar aplicación
actualizarInterfazSesion();
renderizarTecnicos();
