package ar.jsolares.jarvis.movil;

import android.app.Notification;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONObject;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * "Avisos del celular en la PC": cada notificación nueva de una app del celular se le manda a Jarvis en la PC,
 * que la muestra en el notch como un aviso más. Solo si se prendió en la app y se dio el permiso de Android
 * ("Acceso a notificaciones"). WhatsApp (y las apps que elijas) no se mandan: la PC ya los recibe por su cuenta.
 * Si la PC no contesta, el aviso se pierde (no se guarda nada en el celular).
 */
public class NotificacionesCelu extends NotificationListenerService {
    private static final ExecutorService HILO = Executors.newSingleThreadExecutor();
    // Lo último que se mandó, para no repetir la misma notificación cuando la app la actualiza.
    private static final Map<String, Long> RECIENTES = new LinkedHashMap<String, Long>() {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Long> e) { return size() > 80; }
    };

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        SharedPreferences p = Avisos.prefs(this);
        if (!p.getBoolean("notisPC", false)) return;
        String paquete = sbn.getPackageName();
        if (paquete == null || paquete.equals(getPackageName()) || paquete.equals("android") || paquete.equals("com.android.systemui")) return;
        String excluir = "," + p.getString("notisExcluir", "com.whatsapp,com.whatsapp.w4b") + ",";
        if (excluir.contains("," + paquete + ",")) return;
        Notification n = sbn.getNotification();
        if (n == null || sbn.isOngoing() || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        if (n.category != null && (n.category.equals(Notification.CATEGORY_PROGRESS) || n.category.equals(Notification.CATEGORY_TRANSPORT) || n.category.equals(Notification.CATEGORY_SERVICE))) return;
        Bundle x = n.extras;
        String titulo = texto(x.getCharSequence(Notification.EXTRA_TITLE));
        String cuerpo = texto(x.getCharSequence(Notification.EXTRA_BIG_TEXT));
        if (cuerpo.isEmpty()) cuerpo = texto(x.getCharSequence(Notification.EXTRA_TEXT));
        if (titulo.isEmpty() && cuerpo.isEmpty()) return;
        String clave = paquete + "|" + titulo + "|" + cuerpo;
        long ahora = System.currentTimeMillis();
        synchronized (RECIENTES) {
            Long antes = RECIENTES.get(clave);
            if (antes != null && ahora - antes < 10 * 60 * 1000) return;
            RECIENTES.put(clave, ahora);
        }
        String app = paquete;
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo ai = pm.getApplicationInfo(paquete, 0);
            app = String.valueOf(pm.getApplicationLabel(ai));
        } catch (Exception ignorada) { }
        final String fApp = app, fTitulo = titulo, fCuerpo = cuerpo;
        HILO.execute(() -> mandar(p, fApp, paquete, fTitulo, fCuerpo));
    }

    private static String texto(CharSequence c) {
        String s = c == null ? "" : c.toString().trim();
        return s.length() > 300 ? s.substring(0, 300) : s;
    }

    // Primero la dirección de casa; si no contesta, la pública (desde afuera).
    private static void mandar(SharedPreferences p, String app, String paquete, String titulo, String cuerpo) {
        String token = p.getString("token", "");
        if (token.isEmpty()) return;
        for (String base : new String[] { p.getString("base", ""), p.getString("publica", "") }) {
            if (base.isEmpty()) continue;
            try {
                JSONObject o = new JSONObject();
                o.put("app", app); o.put("paquete", paquete); o.put("titulo", titulo); o.put("texto", cuerpo);
                byte[] datos = o.toString().getBytes(StandardCharsets.UTF_8);
                HttpURLConnection c = (HttpURLConnection) new URL(base + "/api/notificaciones").openConnection();
                c.setConnectTimeout(4000);
                c.setReadTimeout(8000);
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                c.setRequestProperty("Authorization", "Bearer " + token);
                try (OutputStream out = c.getOutputStream()) { out.write(datos); }
                int st = c.getResponseCode();
                c.disconnect();
                if (st < 500) return; // llegó (aunque la PC decida no avisar)
            } catch (Exception ignorada) { }
        }
    }
}
