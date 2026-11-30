package ai.asidesimple.reloj

import android.content.Context
import org.json.JSONArray
import java.time.Duration
import java.time.Instant

/**
 * Historial de leads (cifrado, máximo 7 días) y registro de notificacionId ya
 * mostrados, para que un reenvío de pendientes no duplique avisos aunque la
 * app se haya reiniciado.
 */
class Almacen(context: Context) {
    private val prefs = context.getSharedPreferences("reloj_leads", Context.MODE_PRIVATE)

    fun historial(): List<Lead> {
        val guardado = prefs.getString(CLAVE_HISTORIAL, null) ?: return emptyList()
        val texto = Cifrado.descifrar(guardado) ?: guardado.takeIf { it.startsWith("[") } ?: return emptyList()
        val arreglo = JSONArray(texto)
        val limite = Instant.now().minus(Duration.ofDays(DIAS_HISTORIAL))
        val leads = (0 until arreglo.length())
            .mapNotNull { Lead.desdeJson(arreglo.getString(it)) }
            .filter { it.hora.isAfter(limite) }
        if (!guardado.startsWith("v1:") || leads.size != arreglo.length()) guardar(leads)
        return leads
    }

    @Synchronized
    fun borrar() {
        prefs.edit().remove(CLAVE_HISTORIAL).apply()
    }

    private fun guardar(leads: List<Lead>) {
        val arreglo = JSONArray().apply { leads.forEach { put(it.aJson().toString()) } }
        prefs.edit().putString(CLAVE_HISTORIAL, Cifrado.cifrar(arreglo.toString())).apply()
    }

    /** Guarda el lead si es nuevo. Devuelve false si ya se había mostrado. */
    @Synchronized
    fun registrar(lead: Lead): Boolean {
        val vistos = prefs.getString(CLAVE_VISTOS, "")!!.split(',').filter { it.isNotBlank() }
        if (lead.notificacionId.toString() in vistos) return false

        val nuevosVistos = (vistos + lead.notificacionId.toString()).takeLast(MAX_VISTOS)
        val nuevoHistorial = (listOf(lead) + historial()).take(MAX_HISTORIAL)
        prefs.edit().putString(CLAVE_VISTOS, nuevosVistos.joinToString(",")).apply()
        guardar(nuevoHistorial)
        return true
    }

    private companion object {
        const val CLAVE_HISTORIAL = "historial"
        const val CLAVE_VISTOS = "vistos"
        const val MAX_HISTORIAL = 20
        const val MAX_VISTOS = 200
        const val DIAS_HISTORIAL = 7L
    }
}
