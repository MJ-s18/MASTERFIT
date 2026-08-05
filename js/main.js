
document.addEventListener('DOMContentLoaded', function () {

  /* -----------------------------------------------------
      1. VALIDACIÓN DEL FORMULARIO DE CONTACTO
     ----------------------------------------------------- */
  const form = document.getElementById('mfForm');

  if (form) {
    const nombre = document.getElementById('nombre');
    const apellidos = document.getElementById('apellidos');
    const email = document.getElementById('email');
    const telefono = document.getElementById('telefono');
    const successBox = document.getElementById('mfFormSuccess');
    const resetBtn = document.getElementById('mfReset');

    const patterns = {
      nombre: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]{3,40}$/,
      apellidos: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s]{4,60}$/,
      telefono: /^[0-9]{9}$/,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    };

    function validateField(field, pattern) {
      const value = field.value.trim();
      const isValid = pattern.test(value);

      field.classList.remove('is-valid', 'is-invalid');
      field.classList.add(isValid ? 'is-valid' : 'is-invalid');

      return isValid;
    }

    // Validación en tiempo real
    nombre.addEventListener('input', () => validateField(nombre, patterns.nombre));
    apellidos.addEventListener('input', () => validateField(apellidos, patterns.apellidos));
    email.addEventListener('input', () => validateField(email, patterns.email));
    telefono.addEventListener('input', () => validateField(telefono, patterns.telefono));

    // Validación al enviar
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopPropagation();

      const validNombre = validateField(nombre, patterns.nombre);
      const validApellidos = validateField(apellidos, patterns.apellidos);
      const validEmail = validateField(email, patterns.email);
      const validTelefono = validateField(telefono, patterns.telefono);

      const allValid = validNombre && validApellidos && validEmail && validTelefono;

      if (allValid) {
        successBox.classList.remove('d-none');
        form.reset();
        [nombre, apellidos, email, telefono].forEach(f => f.classList.remove('is-valid', 'is-invalid'));

        setTimeout(() => successBox.classList.add('d-none'), 6000);
      } else {
        successBox.classList.add('d-none');
      }
    });

    // Botón "Limpiar"
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        [nombre, apellidos, email, telefono].forEach(f => f.classList.remove('is-valid', 'is-invalid'));
        successBox.classList.add('d-none');
      });
    }
  }

  /* -----------------------------------------------------
      2. MAPA DINÁMICO CON LEAFLET
     ----------------------------------------------------- */
  const mapContainer = document.getElementById('mfMap');

  if (mapContainer && typeof L !== 'undefined') {
    const mapCaption = document.getElementById('mfMapCaption');
    const defaultCoords = [40.4411471, -3.6973192]; // MasterD,C. de Alonso Cano 44-46, Chamberí, Madrid
    const masterDLabel = 'MasterD — C. de Alonso Cano, 44-46, Madrid';
    const accentColor = '#FF5A36';
    const pinIcon = '<svg class="mf-pin-icon" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';

    const map = L.map('mfMap');

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Fórmula de Haversine: distancia en línea recta (km) entre dos coordenadas
    function getDistanceKm(coordsA, coordsB) {
      const toRad = deg => (deg * Math.PI) / 180;
      const R = 6371; // radio de la Tierra en km
      const dLat = toRad(coordsB[0] - coordsA[0]);
      const dLon = toRad(coordsB[1] - coordsA[1]);
      const lat1 = toRad(coordsA[0]);
      const lat2 = toRad(coordsB[0]);
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }

    function formatDistance(km) {
      return km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1) + ' km';
    }

    // Marcador de MasterD, siempre visible
    const masterDMarker = L.marker(defaultCoords).addTo(map).bindPopup(masterDLabel);

    function showOnlyMasterD(message) {
      map.setView(defaultCoords, 15);
      masterDMarker.openPopup();
      if (mapCaption) {
        mapCaption.innerHTML = pinIcon + ' ' + message;
      }
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (position) {
          const userCoords = [position.coords.latitude, position.coords.longitude];
          const distanceKm = getDistanceKm(userCoords, defaultCoords);

          const userMarker = L.circleMarker(userCoords, {
            radius: 8,
            color: accentColor,
            weight: 2,
            fillColor: accentColor,
            fillOpacity: 0.85
          }).addTo(map).bindPopup('Tu ubicación actual');

          L.polyline([userCoords, defaultCoords], {
            color: accentColor,
            weight: 3,
            dashArray: '6 8'
          }).addTo(map);

          map.fitBounds(L.latLngBounds([userCoords, defaultCoords]), { padding: [40, 40] });
          userMarker.openPopup();

          if (mapCaption) {
            mapCaption.innerHTML = pinIcon + ' Estás a <strong>' + formatDistance(distanceKm) + '</strong> de la sede de MasterD en Madrid.';
          }
        },
        function () {
          showOnlyMasterD('No se otorgaron permisos de ubicación, así que no podemos calcular tu distancia. Mostrando la sede de MasterD en Madrid.');
        },
        { timeout: 8000 }
      );
    } else {
      showOnlyMasterD('Tu navegador no soporta geolocalización, así que no podemos calcular tu distancia. Mostrando la sede de MasterD en Madrid.');
    }
  }

});
