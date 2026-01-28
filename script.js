// Inicializar EmailJS con tu clave pública
(function() {
    emailjs.init("IDLuAwqkCwf3xZ3Ui");
})();

// Configuración de EmailJS
const SERVICE_ID = "service_24jda0n";
const TEMPLATE_ID = "template_0uauq78";

// Elementos del DOM
const toyForm = document.getElementById('toy-form');
const submitBtn = document.getElementById('submit-btn');
const successModal = document.getElementById('success-modal');
const errorModal = document.getElementById('error-modal');
const closeModalBtn = document.getElementById('close-modal');
const closeErrorModalBtn = document.getElementById('close-error-modal');
const errorMessage = document.getElementById('error-message');

// Variables de estado
let isSubmitting = false;

// Validación de formulario
function validateForm() {
    let isValid = true;
    const errors = {
        name: '',
        email: '',
        message: ''
    };
    
    // Validar nombre
    const name = document.getElementById('name').value.trim();
    if (name.length < 2) {
        errors.name = 'El nombre debe tener al menos 2 caracteres';
        isValid = false;
    } else if (name.length > 50) {
        errors.name = 'El nombre no puede exceder los 50 caracteres';
        isValid = false;
    }
    
    // Validar email
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        errors.email = 'Por favor, introduce un email válido';
        isValid = false;
    }
    
    // Validar mensaje
    const message = document.getElementById('message').value.trim();
    if (message.length < 10) {
        errors.message = 'El mensaje debe tener al menos 10 caracteres';
        isValid = false;
    } else if (message.length > 1000) {
        errors.message = 'El mensaje no puede exceder los 1000 caracteres';
        isValid = false;
    }
    
    // Mostrar errores
    Object.keys(errors).forEach(key => {
        const errorElement = document.getElementById(`${key}-error`);
        if (errorElement) {
            errorElement.textContent = errors[key];
        }
    });
    
    return isValid;
}

// Limpiar errores al escribir
function setupFormValidation() {
    const inputs = ['name', 'email', 'message'];
    
    inputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        const errorElement = document.getElementById(`${inputId}-error`);
        
        if (input && errorElement) {
            input.addEventListener('input', () => {
                errorElement.textContent = '';
            });
        }
    });
}

// Formatear datos para EmailJS - TODAS LAS VARIABLES
function formatFormData() {
    // Obtener la hora actual formateada
    const now = new Date();
    const time = now.toLocaleString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Obtener el contacto (email y teléfono)
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const contact_info = phone ? `${email} | Tel: ${phone}` : email;
    
    // Obtener el año actual
    const year = now.getFullYear();
    
    // Crear objeto con TODAS las variables que necesita el template
    return {
        name: document.getElementById('name').value.trim(),
        time: time,
        message: document.getElementById('message').value.trim(),
        contact_info: contact_info,
        age_range: document.getElementById('age_range').value,
        toy_type: document.getElementById('toy_type').value,
        budget: document.getElementById('budget').value,
        interest: document.getElementById('interest').value,
        year: year
    };
}

// Enviar formulario
async function submitForm(formData) {
    try {
        // Cambiar estado del botón
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
        
        console.log('📤 Datos a enviar a EmailJS:', formData);
        console.log('🔑 Variables:', Object.keys(formData).join(', '));
        
        // Enviar email usando EmailJS - CON TODAS LAS VARIABLES
        const response = await emailjs.send(
            SERVICE_ID,
            TEMPLATE_ID,
            formData
        );
        
        console.log('✅ Email enviado con éxito:', response);
        console.log('📧 Variables enviadas correctamente');
        
        return { 
            success: true, 
            message: '¡Solicitud enviada con éxito! Nos pondremos en contacto contigo pronto.' 
        };
        
    } catch (error) {
        console.error('❌ Error al enviar email:', error);
        console.error('🔍 Detalles del error:', error.text || error.message);
        
        let errorMsg = 'Ha ocurrido un error al enviar tu solicitud. ';
        
        if (error.status === 400) {
            errorMsg += 'Error 400: Verifica que las variables del template coincidan con las enviadas. ';
            errorMsg += 'Variables enviadas: ' + Object.keys(formData).join(', ');
        } else if (error.status === 0) {
            errorMsg += 'Problema de conexión. Verifica tu internet e intenta nuevamente.';
        } else {
            errorMsg += `Error ${error.status || 'desconocido'}: ${error.text || error.message}`;
        }
        
        return { success: false, message: errorMsg };
        
    } finally {
        // Restaurar botón
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar solicitud';
        isSubmitting = false;
    }
}

// Mostrar modal de éxito
function showSuccessModal() {
    successModal.style.display = 'flex';
}

// Mostrar modal de error
function showErrorModal(message) {
    errorMessage.textContent = message;
    errorModal.style.display = 'flex';
}

// Cerrar modales
function closeModals() {
    successModal.style.display = 'none';
    errorModal.style.display = 'none';
}

// Manejar envío del formulario
toyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Evitar envíos múltiples
    if (isSubmitting) return;
    isSubmitting = true;
    
    // Validar formulario
    if (!validateForm()) {
        isSubmitting = false;
        return;
    }
    
    // Formatear datos
    const formData = formatFormData();
    
    // Verificar en consola
    console.log('📋 Datos del formulario:', formData);
    
    // Enviar formulario
    const result = await submitForm(formData);
    
    if (result.success) {
        showSuccessModal();
        // Limpiar formulario después de 2 segundos
        setTimeout(() => {
            toyForm.reset();
        }, 2000);
    } else {
        showErrorModal(result.message);
    }
});

// Configurar eventos de los modales
closeModalBtn.addEventListener('click', closeModals);
closeErrorModalBtn.addEventListener('click', closeModals);

// Cerrar modal al hacer clic fuera
window.addEventListener('click', (e) => {
    if (e.target === successModal || e.target === errorModal) {
        closeModals();
    }
});

// Configurar validación en tiempo real
setupFormValidation();

// Configurar botón de limpiar formulario
document.querySelector('.btn-reset').addEventListener('click', () => {
    // Limpiar mensajes de error
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
    });
});

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Formulario de Juguetería Feliz cargado correctamente');
    console.log('⚙️ EmailJS configurado con:');
    console.log('   - Service ID:', SERVICE_ID);
    console.log('   - Template ID:', TEMPLATE_ID);
    console.log('   - Public Key: IDLuAwqkCwf3xZ3Ui');
    
    // Agregar estilos de validación
    const style = document.createElement('style');
    style.textContent = `
        input:invalid:not(:focus):not(:placeholder-shown),
        select:invalid:not(:focus),
        textarea:invalid:not(:focus):not(:placeholder-shown) {
            border-color: #ff9800;
            background-color: #fff3e0;
        }
        
        input:valid:not(:placeholder-shown),
        select:valid,
        textarea:valid:not(:placeholder-shown) {
            border-color: #4caf50;
        }
        
        /* Estilo para depuración */
        .debug-info {
            position: fixed;
            bottom: 10px;
            right: 10px;
            background: #333;
            color: #0f0;
            padding: 10px;
            font-family: monospace;
            font-size: 12px;
            border-radius: 5px;
            z-index: 9999;
            display: none;
        }
    `;
    document.head.appendChild(style);
    
    // Mostrar info de depuración
    const debugDiv = document.createElement('div');
    debugDiv.className = 'debug-info';
    debugDiv.id = 'debug-info';
    debugDiv.innerHTML = 'EmailJS activo';
    document.body.appendChild(debugDiv);
});