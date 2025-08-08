// historialarriendo.js - Sistema de historial de arriendos con Supabase
// Configuración de Supabase
const SUPABASE_URL = 'https://drlrjtloiopzwhqwsgqi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRybHJqdGxvaW9wendocXdzZ3FpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0NTAwMzksImV4cCI6MjA2OTAyNjAzOX0.7f1255DDCGnNuxIOPCsXnH6RoF30l3SkLvv6f2YLXNA';

// Contraseña de administrador (CAMBIA ESTA CONTRASEÑA POR UNA MÁS SEGURA)
const ADMIN_PASSWORD = "Marco2025";

// Inicializar cliente de Supabase
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.onload = function () {
  cargarHistorial();
};

// Cargar historial de arriendos completados desde Supabase
async function cargarHistorial() {
  const contenedor = document.getElementById('arriendosCompletadosContainer');
  
  try {
    // Obtener parámetro de búsqueda por serie (si existe)
    const serieBuscada = getQueryParam('serie') || '';
    
    let query = supabaseClient
      .from('arriendos')
      .select(`
        *,
        historial_arriendos (
          fecha,
          tipo,
          herramienta_serie,
          herramienta_nombre,
          herramienta_marca,
          herramienta_modelo,
          numero_guia,
          foto_guia,
          observaciones
        )
      `)
      .eq('estado', 'Completado')
      .order('fecha_devolucion', { ascending: false });

    const { data: arriendosCompletados, error } = await query;

    if (error) {
      console.error('Error loading completed arriendos:', error);
      contenedor.innerHTML = '<p>Error al cargar el historial de arriendos.</p>';
      return;
    }

    // Filtrar por serie si se especifica
    let completados = arriendosCompletados || [];
    if (serieBuscada) {
      completados = completados.filter(arriendo => {
        // Verificar en herramienta inicial
        if (arriendo.herramienta_serie === serieBuscada) return true;
        
        // Verificar en historial
        if (arriendo.historial_arriendos && arriendo.historial_arriendos.some(h => h.herramienta_serie === serieBuscada)) {
          return true;
        }
        
        return false;
      });
    }

    if (completados.length === 0) {
      contenedor.innerHTML = '<p>No hay arriendos completados.</p>';
      return;
    }

    contenedor.innerHTML = '';

    completados.forEach((arriendo) => {
      // Obtener la herramienta final del historial o la inicial
      const herramientaFinal = arriendo.historial_arriendos && arriendo.historial_arriendos.length > 0
        ? arriendo.historial_arriendos[arriendo.historial_arriendos.length - 1]
        : {
            herramienta_nombre: arriendo.herramienta_nombre,
            herramienta_marca: arriendo.herramienta_marca,
            herramienta_modelo: arriendo.herramienta_modelo,
            herramienta_serie: arriendo.herramienta_serie
          };

      const card = document.createElement('div');
      card.classList.add('arriendo-card');

      card.innerHTML = `
        <div class="arriendo-header" onclick="toggleDetalles(this)">
          <span class="flecha">▶</span>
          ID: ${arriendo.id_arriendo || '-'} | Empresa: ${arriendo.nombre_empresa} | Herramienta: ${herramientaFinal.herramienta_nombre || 'Desconocida'}
        </div>
        <div class="arriendo-detalles" style="display:none;">
          <p><strong>RUT Empresa:</strong> ${arriendo.rut_empresa}</p>
          <p><strong>Fecha Inicio:</strong> ${arriendo.fecha_inicio}</p>
          <p><strong>Fecha Término:</strong> ${arriendo.fecha_devolucion || 'Sin info'}</p>
          <p><strong>Responsable Entrega:</strong> ${arriendo.responsable_entrega}</p>
          <p><strong>Responsable Recepción:</strong> ${arriendo.responsable_recepcion || '-'}</p>
          <p><strong>Dirección:</strong> ${arriendo.direccion_entrega}</p>
          <p><strong>Guía Entrega:</strong> ${arriendo.numero_guia || '-'}</p>
          <p><strong>Guía Devolución:</strong> ${arriendo.numero_guia_devolucion || '-'}</p>
          <p><strong>Observaciones:</strong> ${arriendo.observaciones_devolucion || '-'}</p>
          
          <div class="herramienta-final">
            <h4>Herramienta Final:</h4>
            <p><strong>Nombre:</strong> ${herramientaFinal.herramienta_nombre}</p>
            <p><strong>Marca:</strong> ${herramientaFinal.herramienta_marca}</p>
            <p><strong>Modelo:</strong> ${herramientaFinal.herramienta_modelo}</p>
            <p><strong>Serie:</strong> ${herramientaFinal.herramienta_serie}</p>
          </div>

          ${arriendo.foto_guia ? `
            <div class="foto-guia">
              <p><strong>Foto Guía Entrega:</strong></p>
              <img src="${arriendo.foto_guia}" alt="Guía Entrega" style="max-width:150px; margin:5px 0; border-radius:4px; border:1px solid #ccc;">
            </div>
          ` : ''}
          
          ${arriendo.foto_guia_devolucion ? `
            <div class="foto-guia-devolucion">
              <p><strong>Foto Guía Devolución:</strong></p>
              <img src="${arriendo.foto_guia_devolucion}" alt="Guía Devolución" style="max-width:150px; margin:5px 0; border-radius:4px; border:1px solid #ccc;">
            </div>
          ` : ''}
          
          ${arriendo.historial_arriendos && arriendo.historial_arriendos.length > 0 ? `
            <div class="historial-section">
              <h4>Historial de Cambios:</h4>
              ${arriendo.historial_arriendos.map(h => `
                <div class="historial-item" style="border:1px solid #ddd; padding:10px; margin:5px 0; border-radius:4px;">
                  <p><strong>Fecha:</strong> ${h.fecha}</p>
                  <p><strong>Tipo:</strong> ${h.tipo}</p>
                  <p><strong>Herramienta:</strong> ${h.herramienta_nombre} (${h.herramienta_marca} ${h.herramienta_modelo}) (Serie: ${h.herramienta_serie})</p>
                  <p><strong>Número Guía:</strong> ${h.numero_guia || 'N/A'}</p>
                  <p><strong>Observaciones:</strong> ${h.observaciones || 'N/A'}</p>
                  ${h.foto_guia ? `<img src="${h.foto_guia}" alt="Foto Guía" style="max-width:150px; margin-top:8px; border-radius:4px; border:1px solid #ccc;">` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
          
          <div class="acciones" style="margin-top:15px;">
            <button class="btn-eliminar" onclick="mostrarModalEliminacion('${arriendo.id}')" style="background-color:#dc3545; color:white; padding:8px 16px; border:none; border-radius:4px; cursor:pointer;">
              🗑️ Eliminar
            </button>
          </div>
        </div>
      `;

      contenedor.appendChild(card);
    });

  } catch (error) {
    console.error('Unexpected error loading history:', error);
    contenedor.innerHTML = '<p>Error inesperado al cargar el historial.</p>';
  }
}

function toggleDetalles(headerElement) {
  const detalles = headerElement.nextElementSibling;
  const flecha = headerElement.querySelector('.flecha');

  if (detalles.style.display === "none" || detalles.style.display === "") {
    detalles.style.display = "block";
    flecha.textContent = "▼";
  } else {
    detalles.style.display = "none";
    flecha.textContent = "▶";
  }
}

function filtrarTarjetas() {
  const input = document.getElementById("buscarInput").value.toLowerCase();
  const tarjetas = document.querySelectorAll(".arriendo-card");

  tarjetas.forEach(tarjeta => {
    const texto = tarjeta.textContent.toLowerCase();
    tarjeta.style.display = texto.includes(input) ? "" : "none";
  });
}

// ========== FUNCIONES DE SEGURIDAD ==========

// Función para mostrar modal de confirmación con contraseña
function mostrarModalEliminacion(arriendoId) {
  // Crear el modal
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>⚠️ Confirmación de Eliminación</h3>
        <span class="modal-close" onclick="cerrarModal()">&times;</span>
      </div>
      <div class="modal-body">
        <p><strong>¿Estás seguro de eliminar este arriendo completado?</strong></p>
        <p style="color: #dc3545; font-size: 0.9em;">Esta acción no se puede deshacer.</p>
        
        <div class="password-section">
          <label for="adminPassword">Ingresa la contraseña de administrador:</label>
          <input 
            type="password" 
            id="adminPassword" 
            placeholder="Contraseña"
            style="width: 100%; padding: 8px; margin: 10px 0; border: 1px solid #ddd; border-radius: 4px;"
          >
          <div id="passwordError" style="color: #dc3545; font-size: 0.9em; display: none;">
            Contraseña incorrecta
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-cancelar" onclick="cerrarModal()">Cancelar</button>
        <button class="btn-confirmar" onclick="confirmarEliminacion('${arriendoId}')">
          Eliminar
        </button>
      </div>
    </div>
  `;

  // Agregar estilos al modal
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  `;

  // Estilos para el contenido del modal
  const modalContent = modal.querySelector('.modal-content');
  modalContent.style.cssText = `
    background: white;
    border-radius: 8px;
    padding: 0;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  `;

  // Estilos para el header
  const modalHeader = modal.querySelector('.modal-header');
  modalHeader.style.cssText = `
    padding: 20px;
    border-bottom: 1px solid #eee;
    display: flex;
    justify-content: space-between;
    align-items: center;
  `;

  // Estilos para el body
  const modalBody = modal.querySelector('.modal-body');
  modalBody.style.cssText = `
    padding: 20px;
  `;

  // Estilos para el footer
  const modalFooter = modal.querySelector('.modal-footer');
  modalFooter.style.cssText = `
    padding: 20px;
    border-top: 1px solid #eee;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  `;

  // Estilos para los botones
  const btnCancelar = modal.querySelector('.btn-cancelar');
  btnCancelar.style.cssText = `
    padding: 10px 20px;
    border: 1px solid #ddd;
    background: white;
    border-radius: 4px;
    cursor: pointer;
  `;

  const btnConfirmar = modal.querySelector('.btn-confirmar');
  btnConfirmar.style.cssText = `
    padding: 10px 20px;
    border: none;
    background: #dc3545;
    color: white;
    border-radius: 4px;
    cursor: pointer;
  `;

  // Estilos para el botón de cerrar
  const modalClose = modal.querySelector('.modal-close');
  modalClose.style.cssText = `
    font-size: 24px;
    cursor: pointer;
    color: #999;
  `;

  document.body.appendChild(modal);

  // Focus en el input de contraseña
  setTimeout(() => {
    document.getElementById('adminPassword').focus();
  }, 100);

  // Permitir Enter para confirmar
  document.getElementById('adminPassword').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      confirmarEliminacion(arriendoId);
    }
  });
}

// Función para cerrar el modal
function cerrarModal() {
  const modal = document.querySelector('.modal-overlay');
  if (modal) {
    document.body.removeChild(modal);
  }
}

// Función para confirmar la eliminación con verificación de contraseña
function confirmarEliminacion(arriendoId) {
  const passwordInput = document.getElementById('adminPassword');
  const passwordError = document.getElementById('passwordError');
  const password = passwordInput.value;

  // Limpiar error anterior
  passwordError.style.display = 'none';
  passwordInput.style.borderColor = '#ddd';

  // Verificar contraseña
  if (password !== ADMIN_PASSWORD) {
    passwordError.style.display = 'block';
    passwordInput.style.borderColor = '#dc3545';
    passwordInput.focus();
    passwordInput.select();
    return;
  }

  // Si la contraseña es correcta, cerrar modal y proceder con la eliminación
  cerrarModal();
  eliminarArriendo(arriendoId);
}

// Eliminar arriendo completado de Supabase
async function eliminarArriendo(arriendoId) {
  try {
    // Mostrar indicador de carga
    const loadingModal = document.createElement('div');
    loadingModal.className = 'loading-modal';
    loadingModal.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1001;
      ">
        <div style="
          background: white;
          padding: 20px;
          border-radius: 8px;
          text-align: center;
        ">
          <p>Eliminando arriendo...</p>
          <div style="
            width: 20px;
            height: 20px;
            border: 2px solid #f3f3f3;
            border-top: 2px solid #3498db;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 10px auto;
          "></div>
        </div>
      </div>
    `;
    
    // Agregar animación de spin
    const style = document.createElement('style');
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(loadingModal);

    // Eliminar primero el historial relacionado
    const { error: historialError } = await supabaseClient
      .from('historial_arriendos')
      .delete()
      .eq('arriendo_id', arriendoId);

    if (historialError) {
      console.error('Error deleting history:', historialError);
      document.body.removeChild(loadingModal);
      alert('Error al eliminar el historial del arriendo');
      return;
    }

    // Eliminar el arriendo
    const { error: arriendoError } = await supabaseClient
      .from('arriendos')
      .delete()
      .eq('id', arriendoId);

    if (arriendoError) {
      console.error('Error deleting arriendo:', arriendoError);
      document.body.removeChild(loadingModal);
      alert('Error al eliminar el arriendo');
      return;
    }

    // Remover modal de carga
    document.body.removeChild(loadingModal);
    
    // Mostrar mensaje de éxito
    mostrarMensajeExito('Arriendo eliminado exitosamente');
    
    // Recargar la lista
    cargarHistorial();
    
  } catch (error) {
    console.error('Unexpected error deleting arriendo:', error);
    
    // Remover modal de carga si existe
    const loadingModal = document.querySelector('.loading-modal');
    if (loadingModal) {
      document.body.removeChild(loadingModal);
    }
    
    alert('Error inesperado al eliminar el arriendo');
  }
}

// Función para mostrar mensaje de éxito
function mostrarMensajeExito(mensaje) {
  const successModal = document.createElement('div');
  successModal.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      right: 20px;
      background: #28a745;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
      z-index: 1002;
      animation: slideIn 0.3s ease-out;
    ">
      ✅ ${mensaje}
    </div>
  `;

  // Agregar animación
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(successModal);

  // Remover después de 3 segundos
  setTimeout(() => {
    if (document.body.contains(successModal)) {
      document.body.removeChild(successModal);
    }
  }, 3000);
}

function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Función para mostrar alertas (opcional)
function mostrarAlerta(mensaje, tipo) {
  const alertContainer = document.getElementById('alertContainer');
  if (alertContainer) {
    alertContainer.innerHTML = `
      <div class="alert alert-${tipo}">
        ${mensaje}
      </div>
    `;
    setTimeout(() => {
      alertContainer.innerHTML = '';
    }, 3000);
  } else {
    alert(mensaje);
  }
}