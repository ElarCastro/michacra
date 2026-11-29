'use strict';
/* ==========================================================================
   MI-CHACRA · Etapa 6 · Fase 4B: PANEL WEB para tiendas y administrador
   Dirección: https://elarcastro.github.io/michacra/panel/  (abre app/?panel)
   - Misma cuenta (Google o correo) y mismas pantallas del modo tienda,
     cómodas en computadora. No muestra ni guarda datos de chacras.
   - Guarda su caché aparte (CLAVE_DATOS = 'michacra_panel').
   ========================================================================== */

const URL_PANEL = 'https://elarcastro.github.io/michacra/panel/';

/** Pantalla de inicio del panel (sin sesión o sin tienda abierta). */
function renderIngresoPanel() {
  const logo = '<div class="logo">' + ico('marca') + '</div><div class="marca-t">MI-CHACRA</div><p class="center" style="margin:2px 0 14px;font-weight:600">Panel de tiendas</p>';
  let h;
  if (!CUENTA.activa()) {
    h = logo + '<p class="center muted">Maneja tu tienda del mercado desde la computadora: pedidos, productos, fotos y ofertas.</p>' +
      (CUENTA.googleActivo() ? '<button class="btn pri bloque" style="margin-top:16px" data-act="entrarGoogle">' + ico('google') + 'Entrar con Google</button>' +
        '<button class="btn bloque" style="margin-top:8px" data-act="entrarCorreo">' + ico('correo') + 'Entrar con mi correo</button>'
        : '<button class="btn pri bloque" style="margin-top:16px" data-act="entrarCorreo">' + ico('correo') + 'Entrar con mi correo</button>') +
      '<p class="center small muted" style="margin-top:14px">Usa la misma cuenta que en la app del celular.</p>';
  } else {
    const ts = misTiendas();
    h = logo + '<p class="center muted">Entraste como <b>' + esc(CUENTA.email()) + '</b>.</p>' +
      (ts.length ? ts.map(t => '<button class="fila card" style="margin:0 0 8px;text-align:left;width:100%" data-act="panelAbrirTienda" data-id="' + t.id + '">' + logoTienda(t) +
        '<div class="cuerpo-f"><div class="t">' + esc(t.data.nombre) + '</div><div class="d">' + (t.rol === 'dueno' ? 'Dueño' : 'Ayudante') + ' · ' + esc(({ pendiente: 'en revisión', aprobado: 'aprobada', rechazado: 'rechazada', suspendido: 'suspendida' })[t.estado] || t.estado) + '</div></div>' + ico('der') + '</button>').join('')
        : '<div class="card small">Tu cuenta todavía no tiene una tienda en el mercado.</div><button class="btn pri bloque" data-act="quieroVender">' + ico('tienda') + 'Quiero vender (30 días gratis)</button>') +
      (DB.d.esAdmin ? '<button class="btn bloque" style="margin-top:8px" data-act="panelAdmin">' + ico('escudo') + 'Administrar plataforma</button>' : '') +
      '<button class="btn bloque" style="margin-top:8px" data-act="tengoInvitacion">' + ico('personas') + 'Tengo una invitación de ayudante</button>' +
      '<button class="btn ghost bloque" style="margin-top:8px" data-act="cuentaSalir">' + ico('salir') + 'Cerrar sesión</button>';
  }
  h += '<button class="btn ghost bloque chico" style="margin-top:14px" data-act="panelIrApp">' + ico('hoja', 's') + 'Ir a la app de la chacra</button>';
  $('#app').innerHTML = '<div class="ingreso" style="max-width:440px">' + h + '</div>';
}

/** Después de entrar con la cuenta, en el panel. */
async function panelEntrar() {
  await Promise.all([actualizarMisTiendas(), revisarAdmin()]);
  if (misTiendas().length === 1 && !DB.d.esAdmin) { DB.d.miTiendaId = misTiendas()[0].id; return entrarComoTienda(); }
  render();
}
/** Sesión del panel: siempre "solo tienda" (no hay chacras aquí). */
function sesionPanel() {
  const t = miTienda();
  return { id: 'p:' + ((CUENTA.ses() || {}).uid || 'panel'), nombre: t ? t.data.nombre : CUENTA.email(), soloTienda: true, tienda: t ? t.rol : null };
}
ACC.panelAbrirTienda = el => { DB.d.miTiendaId = el.dataset.id; DB.guardar(); iniciarSesion(sesionPanel()); };
ACC.panelAdmin = () => { iniciarSesion(sesionPanel()); location.replace('#/admin'); render(); };
ACC.panelIrApp = () => { try { sessionStorage.removeItem('michacra_panel'); } catch (e) { } location.href = location.pathname.replace(/index\.html$/, ''); };
ACC.copiarPanel = () => compartirTexto('Panel de tiendas de MI-CHACRA (para usar en la computadora): ' + URL_PANEL);
