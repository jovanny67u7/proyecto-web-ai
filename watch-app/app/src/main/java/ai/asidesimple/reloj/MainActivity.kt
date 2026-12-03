package ai.asidesimple.reloj

import ai.asidesimple.reloj.ui.PantallaAcciones
import ai.asidesimple.reloj.ui.PantallaDetalles
import ai.asidesimple.reloj.ui.PantallaHistorial
import ai.asidesimple.reloj.ui.PantallaReposo
import ai.asidesimple.reloj.ui.PantallaSinConexion
import ai.asidesimple.reloj.ui.PantallaTarjeta
import ai.asidesimple.reloj.ui.TemaReloj
import android.Manifest
import android.app.KeyguardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import kotlinx.coroutines.delay

enum class Pantalla { REPOSO, TARJETA, ACCIONES, DETALLES, HISTORIAL }

class MainActivity : ComponentActivity() {
    private val pedirPermiso = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        Log.i(ClienteReloj.TAG, "Permiso de notificaciones: $ok")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            pedirPermiso.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
        RelojService.iniciar(this)
        abrirDesdeNotificacion(intent)
        setContent { TemaReloj { AppReloj() } }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        abrirDesdeNotificacion(intent)
    }

    /** Al tocar el aviso del sistema, se abre directo la tarjeta de ese lead. */
    private fun abrirDesdeNotificacion(intent: Intent?) {
        val id = intent?.getIntExtra(Avisos.EXTRA_NOTIFICACION_ID, -1) ?: -1
        if (id <= 0) return
        val lead = EstadoReloj.historial.value.find { it.notificacionId == id }
            ?: Almacen(this).historial().find { it.notificacionId == id }
        if (lead != null) EstadoReloj.mostrar(lead)
    }
}

@Composable
fun AppReloj() {
    val contexto = LocalContext.current
    val canal by EstadoReloj.canal.collectAsState()
    val hayRed by EstadoReloj.hayRed.collectAsState()
    val historial by EstadoReloj.historial.collectAsState()
    val leadActivo by EstadoReloj.leadActivo.collectAsState()
    var pantalla by remember { mutableStateOf(Pantalla.REPOSO) }
    val guardia = remember { contexto.getSystemService(KeyguardManager::class.java) }
    var bloqueado by remember { mutableStateOf(guardia.isKeyguardLocked) }

    // La actividad puede verse sobre la pantalla bloqueada: si el reloj se
    // bloquea con datos abiertos, se regresa a la tarjeta privada.
    LaunchedEffect(Unit) {
        while (true) {
            bloqueado = guardia.isKeyguardLocked
            delay(1_000)
        }
    }
    LaunchedEffect(bloqueado) {
        if (bloqueado && pantalla in setOf(Pantalla.ACCIONES, Pantalla.DETALLES, Pantalla.HISTORIAL)) {
            pantalla = if (EstadoReloj.leadActivo.value != null) Pantalla.TARJETA else Pantalla.REPOSO
        }
    }
    val conDesbloqueo: (() -> Unit) -> Unit = { accion ->
        if (!guardia.isKeyguardLocked) {
            accion()
        } else {
            guardia.requestDismissKeyguard(contexto as ComponentActivity, object : KeyguardManager.KeyguardDismissCallback() {
                override fun onDismissSucceeded() {
                    bloqueado = false
                    accion()
                }
            })
        }
    }

    // Un lead nuevo (o elegido del historial) abre su tarjeta; null vuelve a reposo.
    LaunchedEffect(leadActivo) {
        pantalla = if (leadActivo != null) Pantalla.TARJETA else Pantalla.REPOSO
    }

    BackHandler(enabled = pantalla != Pantalla.REPOSO) {
        when (pantalla) {
            Pantalla.ACCIONES -> pantalla = Pantalla.TARJETA
            Pantalla.DETALLES -> pantalla = Pantalla.ACCIONES
            Pantalla.TARJETA -> EstadoReloj.mostrar(null)
            else -> pantalla = Pantalla.REPOSO
        }
    }

    val lead = leadActivo
    when {
        pantalla == Pantalla.TARJETA && lead != null ->
            PantallaTarjeta(lead, privado = bloqueado) { conDesbloqueo { pantalla = Pantalla.ACCIONES } }

        pantalla == Pantalla.ACCIONES && lead != null ->
            PantallaAcciones(
                lead,
                alLlamar = {
                    Acciones.llamar(contexto, lead)
                    if (lead.telefono != null) RelojService.registrarContacto(contexto, lead.notificacionId, "LLAMADA")
                },
                alWhatsapp = {
                    Acciones.whatsapp(contexto, lead)
                    if (lead.telefono != null) RelojService.registrarContacto(contexto, lead.notificacionId, "WHATSAPP")
                },
                alVerDetalles = { pantalla = Pantalla.DETALLES },
                alDescartar = { EstadoReloj.mostrar(null) },
            )

        pantalla == Pantalla.DETALLES && lead != null ->
            PantallaDetalles(lead) { pantalla = Pantalla.ACCIONES }

        pantalla == Pantalla.HISTORIAL ->
            PantallaHistorial(
                historial,
                alElegir = { EstadoReloj.mostrar(it) },
                alBorrar = {
                    Almacen(contexto).borrar()
                    EstadoReloj.cargarHistorial(emptyList())
                    pantalla = Pantalla.REPOSO
                },
            )

        !hayRed ->
            PantallaSinConexion { RelojService.reintentar(contexto) }

        else ->
            PantallaReposo(canal, historial) { conDesbloqueo { pantalla = Pantalla.HISTORIAL } }
    }
}
