/* =========================================================
   registro.js
   Logica del formulario de registro (registro.html):
   valida los datos y los envia a /api/registro, que los
   guarda en la base de datos SQL del servidor.
   La estructura del formulario esta en registro.html.
   ========================================================= */
(function () {
    'use strict';

    var API_URL = '/api/registro';
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    var form = document.getElementById('form-registro');
    var errorBox = document.getElementById('registro-error');
    var successBox = document.getElementById('registro-exito');
    var submitButton = document.getElementById('registro-enviar');

    if (!form) return;

    function mostrarError(mensaje, campo) {
        errorBox.textContent = mensaje;
        errorBox.hidden = false;
        if (campo) campo.focus();
    }

    function ocultarError() {
        errorBox.textContent = '';
        errorBox.hidden = true;
    }

    function enviando(activo) {
        submitButton.disabled = activo;
        submitButton.textContent = activo ? 'Enviando...' : 'Registrarme';
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        ocultarError();

        var campos = form.elements;
        var nombre = campos.nombre.value.trim();
        var correo = campos.correo.value.trim();
        var password = campos.password.value;
        var password2 = campos.password2.value;

        // Validacion en el navegador (el servidor vuelve a validar todo)
        if (nombre.length < 2) {
            return mostrarError('Escribe tu nombre completo.', campos.nombre);
        }
        if (!EMAIL_RE.test(correo)) {
            return mostrarError('Ingresa un correo electrónico válido.', campos.correo);
        }
        if (password.length < 8) {
            return mostrarError('La contraseña debe tener al menos 8 caracteres.', campos.password);
        }
        if (password !== password2) {
            return mostrarError('Las contraseñas no coinciden.', campos.password2);
        }

        enviando(true);

        fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre: nombre, correo: correo, password: password })
        })
            .then(function (respuesta) {
                return respuesta.json().catch(function () { return {}; }).then(function (datos) {
                    return { ok: respuesta.ok, datos: datos };
                });
            })
            .then(function (resultado) {
                if (resultado.ok) {
                    form.reset();
                    form.hidden = true;
                    successBox.hidden = false;
                } else {
                    mostrarError(resultado.datos.error || 'No se pudo completar el registro.');
                }
            })
            .catch(function () {
                mostrarError('No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.');
            })
            .then(function () {
                enviando(false);
            });
    });
})();