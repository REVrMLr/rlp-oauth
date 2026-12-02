/* Página de retorno OAuth de Reventa Local Pro.
   Mercado Libre redirige acá con ?code=…&state=…  (o ?error=…).
   El 'state' termina en ".PUERTO" (lo genera la app). Solo se reenvía a http://127.0.0.1:PUERTO,
   nunca a otro dominio, así esta página no puede usarse como redirección abierta. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(window.location.search);
  var code = q.get('code');
  var state = q.get('state');
  var error = q.get('error');
  var errorDesc = q.get('error_description');

  // Sacar el código de la barra de direcciones y del historial de esta página
  if (window.location.search) {
    window.history.replaceState(null, '', window.location.pathname);
  }

  function show(icon, title, text) {
    $('icono').textContent = icon;
    $('titulo').textContent = title;
    $('texto').textContent = text;
  }

  if (error) {
    show('✖', 'No se autorizó la conexión', 'Mercado Libre informó: ' + (errorDesc || error) +
      '. Podés volver a intentarlo desde Reventa Local Pro → Configuración.');
    return;
  }
  if (!code || !state) {
    show('ℹ', 'Página de retorno de Reventa Local Pro',
      'Esta dirección solo se usa cuando autorizás tu cuenta de Mercado Libre desde la aplicación. No hace falta abrirla a mano.');
    return;
  }

  var m = /^[A-Za-z0-9_-]{20,64}\.(\d{2,5})$/.exec(state);
  var port = m ? parseInt(m[1], 10) : 0;
  if (!m || port < 1024 || port > 65535 || !/^[A-Za-z0-9_.-]{5,300}$/.test(code)) {
    show('✖', 'Enlace inválido', 'Los datos recibidos no tienen el formato esperado. Generá un nuevo enlace desde la aplicación.');
    return;
  }

  var params = 'code=' + encodeURIComponent(code) + '&state=' + encodeURIComponent(state);
  var target = 'http://127.0.0.1:' + port + '/oauth/callback?' + params;

  $('abrir').href = target;
  $('acciones').hidden = false;
  $('enlace').value = window.location.origin + window.location.pathname + '?' + params;
  $('manual').hidden = false;
  $('copiar').addEventListener('click', function () {
    var t = $('enlace');
    t.select();
    try {
      navigator.clipboard.writeText(t.value).then(function () { $('copiar').textContent = '¡Copiado!'; });
    } catch (e) {
      document.execCommand('copy');
      $('copiar').textContent = '¡Copiado!';
    }
  });

  show('↻', 'Autorización recibida', 'Volviendo a Reventa Local Pro… Si no pasa nada en unos segundos, tocá el botón.');
  window.setTimeout(function () { window.location.replace(target); }, 700);
})();
