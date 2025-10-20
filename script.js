// Funcionalidad principal de Casa Aura
document.addEventListener('DOMContentLoaded', function() {
    
    // Variables globales
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const contactForm = document.getElementById('contactForm');
    const header = document.querySelector('.header');
    
    // Menú hamburguesa móvil
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Cerrar menú al hacer clic en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Scroll suave para navegación
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = header.offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Efecto de header al hacer scroll
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(196, 30, 58, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(196, 30, 58, 0.95)';
            header.style.boxShadow = 'none';
        }
    });
    
    // Animaciones al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar elementos para animaciones
    const animatedElements = document.querySelectorAll('.service-card, .contact-item, .feature, .stat');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    // Manejo del formulario de contacto
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Obtener datos del formulario
            const formData = new FormData(contactForm);
            const data = {
                name: formData.get('name'),
                phone: formData.get('phone'),
                service: formData.get('service'),
                datetime: formData.get('datetime'),
                message: formData.get('message')
            };
            
            // Validar datos
            if (!data.name || !data.phone || !data.service || !data.datetime) {
                showNotification('Por favor completa todos los campos obligatorios', 'error');
                return;
            }
            
            // Enviar datos al chatbot N8N
            window.CasaAuraAPI.sendToChatbot(data);
            
            // Limpiar formulario
            contactForm.reset();
        });
    }
    
    // Sistema de notificaciones
    function showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Estilos de la notificación
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
            font-family: 'Open Sans', sans-serif;
        `;
        
        // Agregar al DOM
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Funcionalidad de cerrar
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        });
        
        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.transform = 'translateX(400px)';
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        document.body.removeChild(notification);
                    }
                }, 300);
            }
        }, 5000);
    }
    
    // Efectos de hover mejorados para tarjetas de servicios
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Contador animado para estadísticas
    const stats = document.querySelectorAll('.stat h3');
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalValue = target.textContent;
                const numericValue = parseInt(finalValue.replace(/\D/g, ''));
                
                if (numericValue) {
                    animateCounter(target, 0, numericValue, 2000, finalValue);
                }
                
                statsObserver.unobserve(target);
            }
        });
    }, { threshold: 0.5 });
    
    stats.forEach(stat => {
        statsObserver.observe(stat);
    });
    
    function animateCounter(element, start, end, duration, originalText) {
        const startTime = performance.now();
        const suffix = originalText.replace(/\d/g, '');
        
        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Función de easing
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (end - start) * easeOutQuart);
            
            element.textContent = current + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = originalText;
            }
        }
        
        requestAnimationFrame(updateCounter);
    }
    
    // Validación en tiempo real del formulario
    const formInputs = document.querySelectorAll('#contactForm input, #contactForm select, #contactForm textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
    
    function validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Limpiar errores previos
        clearFieldError(field);
        
        // Validaciones específicas
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'Este campo es obligatorio';
        } else if (field.type === 'tel' && value && !/^[\d\s\-\+\(\)]+$/.test(value)) {
            isValid = false;
            errorMessage = 'Formato de teléfono inválido';
        } else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            isValid = false;
            errorMessage = 'Formato de email inválido';
        }
        
        if (!isValid) {
            showFieldError(field, errorMessage);
        }
        
        return isValid;
    }
    
    function showFieldError(field, message) {
        field.style.borderColor = '#f44336';
        field.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';
        
        // Crear mensaje de error
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        errorDiv.style.cssText = `
            color: #f44336;
            font-size: 0.8rem;
            margin-top: 5px;
            font-weight: 500;
        `;
        
        field.parentNode.appendChild(errorDiv);
    }
    
    function clearFieldError(field) {
        field.style.borderColor = '#e0e0e0';
        field.style.boxShadow = 'none';
        
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }
    
    // Efecto parallax suave para elementos flotantes
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.element');
        
        parallaxElements.forEach((element, index) => {
            const speed = 0.5 + (index * 0.1);
            element.style.transform = `translateY(${scrolled * speed}px) rotate(${scrolled * 0.1}deg)`;
        });
    });
    
    // Lazy loading para imágenes (si se agregan en el futuro)
    const imageObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    // Integración con chatbot N8N
    window.CasaAuraAPI = {
        // Función para enviar datos al chatbot
        sendToChatbot: function(data) {
            console.log('Enviando datos al chatbot N8N:', data);
            
            // Llamada al webhook de N8N
            fetch('https://oaco.app.n8n.cloud/webhook/e5d39ca8-4a9a-40e6-bffc-0ef779d2c4c8/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: data.message || 'Consulta desde formulario web',
                    userData: {
                        name: data.name,
                        phone: data.phone,
                        service: data.service,
                        datetime: data.datetime,
                        message: data.message,
                        source: 'website_form'
                    }
                })
            })
            .then(response => response.json())
            .then(responseData => {
                console.log('Respuesta del chatbot:', responseData);
                showNotification('Tu consulta ha sido enviada a Lucerito. Te contactaremos pronto.', 'success');
            })
            .catch(error => {
                console.error('Error al enviar al chatbot:', error);
                showNotification('Hubo un problema al enviar tu consulta. Por favor intenta de nuevo.', 'error');
            });
        },
        
        // Función para obtener disponibilidad
        getAvailability: function(date) {
            console.log('Consultando disponibilidad para:', date);
            // Implementar consulta de disponibilidad
        },
        
        // Función para confirmar reserva
        confirmReservation: function(reservationId) {
            console.log('Confirmando reserva:', reservationId);
            // Implementar confirmación de reserva
        }
    };
    
    // Mensaje de bienvenida en consola
    console.log('%c🏛️ Casa Aura - Centro de Bienestar y Acompañamiento', 'color: #C41E3A; font-size: 16px; font-weight: bold;');
    console.log('%c✅ Chatbot N8N integrado y funcionando', 'color: #FF6B35; font-size: 12px;');
    console.log('%c🤖 Lucerito está lista para atender consultas', 'color: #4CAF50; font-size: 12px;');
    
});

// Funciones utilitarias adicionales
function formatPhoneNumber(phone) {
    // Formatear número de teléfono colombiano
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
        return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
    } else if (cleaned.length === 11 && cleaned.startsWith('57')) {
        return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})/, '+$1 $2 $3 $4');
    }
    return phone;
}

function validateDateTime(dateTimeString) {
    const selectedDate = new Date(dateTimeString);
    const now = new Date();
    
    // Verificar que la fecha sea futura
    if (selectedDate <= now) {
        return false;
    }
    
    // Verificar que no sea más de 30 días en el futuro
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    if (selectedDate > thirtyDaysFromNow) {
        return false;
    }
    
    return true;
}

// Exportar funciones para uso global
window.CasaAuraUtils = {
    formatPhoneNumber,
    validateDateTime
};
