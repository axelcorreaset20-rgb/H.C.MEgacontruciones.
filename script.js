/* ================================================================
   H.C. MEGA CONSTRUCCIONES — COMPORTAMIENTO DEL SITIO
   ================================================================
   Este archivo tiene 8 partes independientes. Cada una arranca con
   un título en mayúsculas. Si algo no funciona, revisá la consola
   del navegador (F12 -> pestaña "Console") para ver errores.

   1. CONFIGURACIÓN            -> lo primero que tenés que editar
   2. Encabezado (scroll + menú mobile)
   3. Animaciones al hacer scroll
   4. Filtro de proyectos
   5. Álbum de fotos de cada proyecto (lightbox)
      -> PARA CARGAR TUS PROPIAS FOTOS: reemplazá los archivos
      dentro de la carpeta "fotos" por los tuyos, manteniendo el
      mismo nombre de archivo (o cambiá las rutas dentro del
      atributo data-gallery de cada proyecto en index.html).
   6. Asistente de presupuesto (los 4 pasos)
   7. Armado del mensaje de WhatsApp y envío (presupuesto)
   8. Formulario de "Trabajá con nosotros"
   ================================================================ */

/* ============================================================
   1. CONFIGURACIÓN — EDITÁ ESTO CON TUS DATOS REALES
   ============================================================ */
const WHATSAPP_NUMBER = "5491165538523";
// ⚠️ Reemplazá el número de arriba por tu WhatsApp real.
// Formato: código de país + código de área SIN el 0 + número SIN el 15.
// Ejemplo Argentina, Buenos Aires, número 11-2345-6789 -> "5491123456789"
//   54   = Argentina
//   9    = prefijo obligatorio para celulares argentinos en wa.me
//   11   = código de área (sin el 0 inicial)
//   23456789 = número (sin el 15 inicial)

const BUSINESS_NAME = "H.C. Mega Construcciones";


(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     2. ENCABEZADO (header)
     - le agrega una sombra cuando el usuario hace scroll
     - abre/cierra el menú en celular
     ============================================================ */
  var header = document.getElementById('site-header');
  window.addEventListener('scroll', function(){
    header.classList.toggle('scrolled', window.scrollY > 8);
  }, {passive:true});

  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  navToggle.addEventListener('click', function(){
    var open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ============================================================
     3. ANIMACIONES AL HACER SCROLL
     Cualquier elemento con la clase "reveal" arranca invisible
     (eso lo define el CSS). Cuando ese elemento entra en pantalla,
     le agregamos la clase "in" y el CSS lo hace aparecer con
     una transición suave.
     ============================================================ */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:0.12});
    revealEls.forEach(function(el){ io.observe(el); });
  }

  /* ============================================================
     4. FILTRO DE PROYECTOS
     Cada botón de filtro tiene data-filter="remo|elec|alba|all".
     Cada tarjeta de proyecto tiene data-cat="remo|elec|alba".
     Al clickear un filtro, mostramos solo las tarjetas que
     coinciden (o todas, si el filtro es "all").
     ============================================================ */
  var filterTabs = document.querySelectorAll('.filter-tab');
  var projectCards = document.querySelectorAll('.project-card');
  filterTabs.forEach(function(tab){
    tab.addEventListener('click', function(){
      filterTabs.forEach(function(t){ t.classList.remove('active'); });
      tab.classList.add('active');
      var filter = tab.getAttribute('data-filter');
      projectCards.forEach(function(card){
        var show = filter === 'all' || card.getAttribute('data-cat') === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  /* ============================================================
     5. ÁLBUM DE FOTOS DE CADA PROYECTO (lightbox)
     ============================================================
     Cada tarjeta de proyecto (.project-card) tiene un atributo
     data-gallery con la lista de fotos en formato JSON, por
     ejemplo: '["fotos/foto1.jpg","fotos/foto2.jpg"]'.

     Al tocar la tarjeta, leemos esa lista y mostramos las fotos
     de a una en un cuadro grande (el "lightbox"), con flechas
     para pasar de foto y un botón para cerrar.
     ============================================================ */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxTitle = document.getElementById('lightbox-title');
    var lightboxCounter = document.getElementById('lightbox-counter');
    var lightboxPrev = document.getElementById('lightbox-prev');
    var lightboxNext = document.getElementById('lightbox-next');
    var lightboxClose = document.getElementById('lightbox-close');
    var lightboxBackdrop = document.getElementById('lightbox-backdrop');

    var galleryPhotos = [];
    var galleryTitle = '';
    var galleryIndex = 0;
    var lastFocusedEl = null;

    function openGallery(card){
      var raw = card.getAttribute('data-gallery');
      if (!raw) return;
      try {
        galleryPhotos = JSON.parse(raw);
      } catch (err) {
        console.error('data-gallery inválido en esta tarjeta de proyecto:', err);
        return;
      }
      if (!galleryPhotos.length) return;

      galleryTitle = card.getAttribute('data-title') || '';
      galleryIndex = 0;
      lastFocusedEl = document.activeElement;

      renderGalleryPhoto();
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; // evita que la página scrollee detrás del álbum
      lightboxClose.focus();
    }

    function closeGallery(){
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedEl) lastFocusedEl.focus();
    }

    function renderGalleryPhoto(){
      lightboxImg.src = galleryPhotos[galleryIndex];
      lightboxImg.alt = galleryTitle + ' — foto ' + (galleryIndex + 1);
      lightboxTitle.textContent = galleryTitle;
      lightboxCounter.textContent = (galleryIndex + 1) + ' / ' + galleryPhotos.length;
    }

    function showPrevPhoto(){
      galleryIndex = (galleryIndex - 1 + galleryPhotos.length) % galleryPhotos.length;
      renderGalleryPhoto();
    }
    function showNextPhoto(){
      galleryIndex = (galleryIndex + 1) % galleryPhotos.length;
      renderGalleryPhoto();
    }

    projectCards.forEach(function(card){
      card.addEventListener('click', function(){ openGallery(card); });
      // Enter/Espacio también abren el álbum (la tarjeta es navegable por teclado)
      card.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGallery(card);
        }
      });
    });

    lightboxClose.addEventListener('click', closeGallery);
    lightboxBackdrop.addEventListener('click', closeGallery);
    lightboxPrev.addEventListener('click', showPrevPhoto);
    lightboxNext.addEventListener('click', showNextPhoto);

    document.addEventListener('keydown', function(e){
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeGallery();
      if (e.key === 'ArrowLeft') showPrevPhoto();
      if (e.key === 'ArrowRight') showNextPhoto();
    });
  }

  /* ============================================================
     6. ASISTENTE DE PRESUPUESTO (el "wizard" de 4 pasos)
     ============================================================
     Idea general:
     - Guardamos todo lo que el cliente va eligiendo en un objeto
       llamado "quote" (servicio, detalle, zona, etc).
     - Solo se ve un <fieldset class="wizard-panel"> a la vez;
       los demás quedan con display:none gracias a la clase "active".
     - Los botones de opción (servicio, tamaño, horario) no son
       checkboxes de HTML: son <button> normales a los que les
       leemos data-field y data-value cuando el usuario los toca.
     - En el paso 4 armamos un resumen y, al confirmar, generamos
       el link de WhatsApp (ver parte 6) y lo abrimos.
  */

  var wizard = document.getElementById('quote-wizard');
  if (!wizard) return; // si no existe el wizard en esta página, no seguimos

  var quote = {
    servicio: '',
    detalle: '',
    zona: '',
    tamano: '',
    nombre: '',
    telefono: '',
    horario: ''
  };

  var currentStep = 1;
  var totalSteps = 4;

  var panels = wizard.querySelectorAll('.wizard-panel');
  var dots = wizard.querySelectorAll('.wizard-step-dot');

  // --- 5.a botones de opción (servicio / tamaño / horario) ---
  // Todos comparten la misma lógica: al hacer click, guardan su
  // data-value en "quote[data-field]" y se marcan como seleccionados
  // (aria-pressed="true"), sacando la marca de sus hermanos.
  wizard.querySelectorAll('[data-field]').forEach(function(button){
    button.addEventListener('click', function(){
      var field = button.getAttribute('data-field');
      var value = button.getAttribute('data-value');
      quote[field] = value;

      // desmarcar las otras opciones del mismo grupo
      var group = button.closest('.option-grid, .option-grid--compact');
      group.querySelectorAll('[data-field="' + field + '"]').forEach(function(b){
        b.setAttribute('aria-pressed', 'false');
      });
      button.setAttribute('aria-pressed', 'true');
      clearError(button.closest('.wizard-panel'));
    });
  });

  // --- 5.b avanzar / retroceder ---
  wizard.querySelectorAll('.wizard-next').forEach(function(btn){
    btn.addEventListener('click', function(){
      if (validateStep(currentStep)) goToStep(currentStep + 1);
    });
  });
  wizard.querySelectorAll('.wizard-back').forEach(function(btn){
    btn.addEventListener('click', function(){
      goToStep(currentStep - 1);
    });
  });

  function goToStep(step){
    if (step < 1 || step > totalSteps) return;
    currentStep = step;

    panels.forEach(function(panel){
      var isActive = Number(panel.getAttribute('data-panel')) === step;
      panel.classList.toggle('active', isActive);
    });

    dots.forEach(function(dot){
      var dotStep = Number(dot.getAttribute('data-step'));
      dot.classList.toggle('active', dotStep === step);
      dot.classList.toggle('completed', dotStep < step);
    });

    if (step === 4) renderSummary();

    // mover el foco al título del paso nuevo (mejor accesibilidad
    // para quienes navegan con teclado o lector de pantalla)
    var activePanel = wizard.querySelector('.wizard-panel.active .wizard-question');
    if (activePanel) {
      activePanel.setAttribute('tabindex', '-1');
      activePanel.focus({preventScroll:true});
    }
    wizard.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'});
  }

  // --- 5.c validación simple por paso ---
  // Antes de avanzar, chequeamos que lo obligatorio de ESE paso
  // esté completo. Si falta algo, mostramos un mensaje de error
  // dentro del mismo panel en vez de dejar avanzar.
  function validateStep(step){
    var panel = wizard.querySelector('.wizard-panel[data-panel="' + step + '"]');
    clearError(panel);

    if (step === 1 && !quote.servicio){
      showError(panel, 'Elegí una opción para continuar.');
      return false;
    }

    if (step === 2){
      var detalle = document.getElementById('q-detalle');
      var zona = document.getElementById('q-zona');
      quote.detalle = detalle.value.trim();
      quote.zona = zona.value.trim();
      if (!quote.detalle || !zona.value.trim()){
        showError(panel, 'Contanos qué querés hacer y en qué zona.');
        return false;
      }
    }

    if (step === 3){
      var nombre = document.getElementById('q-nombre');
      var telefono = document.getElementById('q-telefono');
      quote.nombre = nombre.value.trim();
      quote.telefono = telefono.value.trim();
      if (!quote.nombre || !quote.telefono){
        showError(panel, 'Necesitamos tu nombre y tu teléfono para contactarte.');
        return false;
      }
    }

    return true;
  }

  function showError(panel, message){
    var err = panel.querySelector('.wizard-error');
    err.textContent = message;
    err.classList.add('show');
  }
  function clearError(panel){
    var err = panel.querySelector('.wizard-error');
    if (err) err.classList.remove('show');
  }

  // --- 5.d resumen del paso 4 ---
  // Recorre el objeto "quote" y arma una lista de definición
  // (<dt>/<dd>) legible antes de que el cliente confirme el envío.
  var LABELS = {
    servicio: 'Servicio',
    tamano: 'Tamaño aprox.',
    zona: 'Zona',
    detalle: 'Detalle',
    nombre: 'Nombre',
    telefono: 'Teléfono',
    horario: 'Horario preferido'
  };
  function renderSummary(){
    var summary = document.getElementById('wizard-summary');
    var order = ['servicio', 'zona', 'tamano', 'detalle', 'nombre', 'telefono', 'horario'];
    var html = '';
    order.forEach(function(key){
      var value = quote[key] || 'No especificado';
      html += '<dt>' + LABELS[key] + '</dt><dd>' + escapeHtml(value) + '</dd>';
    });
    summary.innerHTML = html;
  }
  function escapeHtml(str){
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ============================================================
     7. ARMAR EL MENSAJE Y ABRIR WHATSAPP
     ============================================================
     wa.me es un link especial de WhatsApp: al abrirlo, WhatsApp
     (web o la app del celular) se abre con un chat ya iniciado
     hacia el número indicado, con un mensaje precargado en el
     cuadro de texto. El cliente solo tiene que apretar "enviar".

     OJO: esto NO manda el mensaje solo. Una página sin servidor
     no puede enviar WhatsApp de forma 100% automática (eso
     requeriría contratar la API de WhatsApp Business). Este
     método es el estándar para sitios chicos: deja todo listo
     para que el envío sea un solo toque.
  */
  var quoteForm = document.getElementById('quote-form');
  var successBox = document.getElementById('wizard-success');
  var successLink = document.getElementById('wizard-success-link');

  quoteForm.addEventListener('submit', function(e){
    e.preventDefault();
    if (!validateStep(3)) { goToStep(3); return; } // por si tocaron "Atrás" y borraron algo

    var message = buildWhatsAppMessage(quote);
    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

    successLink.href = url;
    successBox.classList.add('show');
    successBox.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});

    window.open(url, '_blank');
  });

  function buildWhatsAppMessage(q){
    var lines = [
      'Hola ' + BUSINESS_NAME + ', quiero pedir un presupuesto:',
      '',
      '🔧 Servicio: ' + (q.servicio || 'No especificado'),
      '📍 Zona: ' + (q.zona || 'No especificado'),
      '📐 Tamaño aprox.: ' + (q.tamano || 'No especificado'),
      '📝 Detalle: ' + (q.detalle || 'No especificado'),
      '',
      '👤 Nombre: ' + (q.nombre || 'No especificado'),
      '📞 Teléfono: ' + (q.telefono || 'No especificado'),
      '🕐 Horario preferido: ' + (q.horario || 'Cuando sea')
    ];
    return lines.join('\n');
  }

  /* ============================================================
     8. FORMULARIO DE "TRABAJÁ CON NOSOTROS"
     ============================================================
     Mismo mecanismo que el presupuesto, pero más simple: es un
     solo paso. Al enviar, armamos el mensaje con los datos de la
     postulación y abrimos WhatsApp con todo listo.
     ============================================================ */
  var jobForm = document.getElementById('job-form');
  if (jobForm) {
    var jobError = document.getElementById('job-error');
    var jobSuccessBox = document.getElementById('job-success');
    var jobSuccessLink = document.getElementById('job-success-link');

    jobForm.addEventListener('submit', function(e){
      e.preventDefault();

      var nombre = document.getElementById('j-nombre').value.trim();
      var telefono = document.getElementById('j-telefono').value.trim();
      var puesto = document.getElementById('j-puesto').value;
      var experiencia = document.getElementById('j-experiencia').value.trim();

      if (!nombre || !telefono) {
        jobError.textContent = 'Necesitamos tu nombre y tu teléfono para contactarte.';
        jobError.classList.add('show');
        return;
      }
      jobError.classList.remove('show');

      var lines = [
        'Hola ' + BUSINESS_NAME + ', quiero postularme para trabajar:',
        '',
        '👤 Nombre: ' + nombre,
        '📞 Teléfono: ' + telefono,
        '🛠️ Puesto de interés: ' + (puesto || 'No especificado'),
        '📝 Experiencia: ' + (experiencia || 'No especificada')
      ];
      var message = lines.join('\n');
      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      jobSuccessLink.href = url;
      jobSuccessBox.classList.add('show');
      jobSuccessBox.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});

      window.open(url, '_blank');
    });
  }

})();
