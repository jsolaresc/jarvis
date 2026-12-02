package ar.jsolares.jarvis.movil;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;

import androidx.core.app.NotificationCompat;

import java.net.HttpURLConnection;
import java.net.URL;

/**
 * "Encontrar el teléfono": suena como una alarma (canal de alarma de Android, al máximo) aunque el celular esté en silencio o en
 * vibración, y vibra, hasta que se toca "Lo encontré" o se abre la app. Por las dudas se corta solo a los 5 minutos y deja el
 * volumen de alarma como estaba.
 */
public class Sonar {
    static final String CANAL = "encontrar";
    static final int NOTIF = 4710;
    static final long TOPE_MS = 5 * 60 * 1000;
    private static MediaPlayer reproductor;
    private static Vibrator vibrador;
    private static Handler reloj;
    private static int volumenAntes = -1;

    public static synchronized boolean sonando() { return reproductor != null; }

    public static synchronized void empezar(Context c) {
        Context app = c.getApplicationContext();
        if (reproductor != null) return; // ya suena
        AudioManager am = (AudioManager) app.getSystemService(Context.AUDIO_SERVICE);
        try {
            volumenAntes = am.getStreamVolume(AudioManager.STREAM_ALARM);
            am.setStreamVolume(AudioManager.STREAM_ALARM, am.getStreamMaxVolume(AudioManager.STREAM_ALARM), 0);
        } catch (Exception ignored) { volumenAntes = -1; } // con "No molestar" Android puede no dejar tocar el volumen
        Uri sonido = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sonido == null) sonido = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        if (sonido == null) sonido = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        try {
            MediaPlayer mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            mp.setDataSource(app, sonido);
            mp.setLooping(true);
            mp.setWakeMode(app, PowerManager.PARTIAL_WAKE_LOCK);
            mp.prepare();
            mp.start();
            reproductor = mp;
        } catch (Exception e) { reproductor = null; }
        try {
            vibrador = (Vibrator) app.getSystemService(Context.VIBRATOR_SERVICE);
            long[] patron = { 0, 700, 400, 700, 900 };
            if (vibrador != null) {
                if (Build.VERSION.SDK_INT >= 26) vibrador.vibrate(VibrationEffect.createWaveform(patron, 0), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
                else vibrador.vibrate(patron, 0);
            }
        } catch (Exception ignored) {}
        if (reproductor == null && vibrador == null) return;
        if (reproductor == null) reproductor = new MediaPlayer(); // sin sonido posible: queda "sonando" solo con vibración
        notificar(app);
        reloj = new Handler(Looper.getMainLooper());
        reloj.postDelayed(() -> parar(app, false), TOPE_MS);
    }

    public static synchronized void parar(Context c, boolean avisarPC) {
        Context app = c.getApplicationContext();
        if (reproductor == null) return;
        try { reproductor.stop(); } catch (Exception ignored) {}
        try { reproductor.release(); } catch (Exception ignored) {}
        reproductor = null;
        try { if (vibrador != null) vibrador.cancel(); } catch (Exception ignored) {}
        vibrador = null;
        if (reloj != null) { reloj.removeCallbacksAndMessages(null); reloj = null; }
        if (volumenAntes >= 0) {
            try { ((AudioManager) app.getSystemService(Context.AUDIO_SERVICE)).setStreamVolume(AudioManager.STREAM_ALARM, volumenAntes, 0); } catch (Exception ignored) {}
            volumenAntes = -1;
        }
        try { ((NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(NOTIF); } catch (Exception ignored) {}
        if (avisarPC) avisarEncontrado(app);
    }

    private static void notificar(Context app) {
        NotificationManager nm = (NotificationManager) app.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Encontrar el teléfono", NotificationManager.IMPORTANCE_HIGH);
            canal.setDescription("Cuando le pedís a Jarvis en la PC que haga sonar el celular.");
            canal.setSound(null, null); // el sonido lo pone la alarma, no la notificación
            nm.createNotificationChannel(canal);
        }
        Intent encontre = new Intent(app, Receptor.class).setAction("ar.jsolares.jarvis.ENCONTRE");
        PendingIntent piEncontre = PendingIntent.getBroadcast(app, 7, encontre, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent abrir = new Intent(app, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent piAbrir = PendingIntent.getActivity(app, 8, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new NotificationCompat.Builder(app, CANAL)
            .setSmallIcon(R.drawable.ic_aviso)
            .setContentTitle("¡Acá estoy!")
            .setContentText("Jarvis te ayuda a encontrar el celular. Tocá para apagarlo.")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setOngoing(true)
            .setContentIntent(piAbrir)
            .setDeleteIntent(piEncontre)
            .addAction(0, "Lo encontré", piEncontre)
            .build();
        try { nm.notify(NOTIF, n); } catch (SecurityException ignored) {}
    }

    // Le avisa a la PC (para que deje de esperar y diga que apareció).
    private static void avisarEncontrado(Context app) {
        SharedPreferences p = Avisos.prefs(app);
        String token = p.getString("token", "");
        if (token.isEmpty()) return;
        new Thread(() -> {
            for (String base : new String[] { p.getString("base", ""), p.getString("publica", "") }) {
                if (base.isEmpty()) continue;
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(base + "/api/telefono/encontrado").openConnection();
                    c.setRequestMethod("POST"); c.setConnectTimeout(4000); c.setReadTimeout(6000);
                    c.setRequestProperty("Authorization", "Bearer " + token);
                    c.setDoOutput(true); c.getOutputStream().close();
                    if (c.getResponseCode() == 200) return;
                } catch (Exception ignored) {}
            }
        }, "jarvis-encontrado").start();
    }

    /** "Lo encontré" (o deslizar la notificación). */
    public static class Receptor extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent i) { parar(c, true); }
    }
}
