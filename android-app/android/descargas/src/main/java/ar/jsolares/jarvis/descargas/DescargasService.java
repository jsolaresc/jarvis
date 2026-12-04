package ar.jsolares.jarvis.descargas;

import android.app.Service;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;

import com.yausername.ffmpeg.FFmpeg;
import com.yausername.youtubedl_android.YoutubeDL;
import com.yausername.youtubedl_android.YoutubeDLRequest;

import java.io.File;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import kotlin.Unit;

/**
 * yt-dlp y ffmpeg para Jarvis. Jarvis se conecta (bindService, con permiso de firma) y pide por mensajes:
 *   DESCARGAR (id, url, modo, calidad) · CANCELAR (id) · ACTUALIZAR · ESTADO
 * y recibe PROGRESO (id, pct, linea) · LISTO (id, nombre, archivo, bytes) · ERROR (id, error) · RESULTADO (estado, version).
 * El archivo queda en files/listos y Jarvis lo lee por ArchivosProvider.
 * yt-dlp actualizado queda guardado acá: actualizar Jarvis no lo toca.
 */
public class DescargasService extends Service {
    public static final int DESCARGAR = 1, CANCELAR = 2, ACTUALIZAR = 3, ESTADO = 4;
    public static final int PROGRESO = 10, LISTO = 11, ERROR = 12, RESULTADO = 13;
    private static final ExecutorService HILO = Executors.newSingleThreadExecutor();
    private static volatile boolean listo = false;

    private final Messenger mensajero = new Messenger(new Handler(Looper.getMainLooper()) {
        @Override public void handleMessage(Message m) { atender(m); }
    });

    @Override public IBinder onBind(Intent intent) { return mensajero.getBinder(); }

    private void preparar() throws Exception {
        if (listo) return;
        YoutubeDL.getInstance().init(getApplicationContext());
        FFmpeg.getInstance().init(getApplicationContext());
        listo = true;
    }

    private static void responder(Messenger a, int que, Bundle datos) {
        if (a == null) return;
        Message m = Message.obtain(null, que);
        m.setData(datos);
        try { a.send(m); } catch (RemoteException ignorada) { }
    }

    private void atender(Message m) {
        final Messenger a = m.replyTo;
        final Bundle d = m.getData() == null ? new Bundle() : new Bundle(m.getData());
        final String id = d.getString("id", "");
        switch (m.what) {
            case DESCARGAR: HILO.execute(() -> descargar(a, id, d.getString("url", ""), d.getString("modo", "video"), d.getString("calidad", "1080"))); break;
            case CANCELAR: try { YoutubeDL.getInstance().destroyProcessById(id); } catch (Exception ignorada) { } break;
            case ACTUALIZAR: HILO.execute(() -> {
                Bundle r = new Bundle(); r.putString("id", id);
                try {
                    preparar();
                    YoutubeDL.UpdateStatus s = YoutubeDL.getInstance().updateYoutubeDL(getApplicationContext(), YoutubeDL.UpdateChannel._STABLE);
                    r.putString("estado", s == YoutubeDL.UpdateStatus.DONE ? "actualizado" : "al_dia");
                    responder(a, RESULTADO, r);
                } catch (Throwable e) { r.putString("error", "No pude actualizar yt-dlp: " + e.getMessage()); responder(a, ERROR, r); }
            }); break;
            case ESTADO: { Bundle r = new Bundle(); r.putString("id", id); r.putString("estado", "ok"); responder(a, RESULTADO, r); break; }
            default: break;
        }
    }

    private void descargar(Messenger a, String id, String url, String modo, String calidad) {
        File carpeta = new File(getCacheDir(), "ytdl-" + id);
        try {
            if (!url.startsWith("https://") && !url.startsWith("http://")) throw new Exception("Ese link no sirve.");
            Bundle p0 = new Bundle(); p0.putString("id", id); p0.putFloat("pct", 0); p0.putString("linea", "Preparando…"); responder(a, PROGRESO, p0);
            preparar();
            carpeta.mkdirs();
            YoutubeDLRequest r = new YoutubeDLRequest(url);
            r.addOption("--no-playlist");
            r.addOption("--no-mtime");
            r.addOption("-o", carpeta.getAbsolutePath() + "/%(title).90B.%(ext)s");
            if ("audio".equals(modo)) {
                r.addOption("-x"); r.addOption("--audio-format", "mp3"); r.addOption("--audio-quality", "0");
            } else {
                String h = calidad.replaceAll("[^0-9]", ""); if (h.isEmpty()) h = "1080";
                r.addOption("-f", "bv*[height<=" + h + "][ext=mp4]+ba[ext=m4a]/b[height<=" + h + "][ext=mp4]/bv*[height<=" + h + "]+ba/b");
                r.addOption("--merge-output-format", "mp4");
            }
            YoutubeDL.getInstance().execute(r, id, false, (Float pct, Long eta, String linea) -> {
                Bundle p = new Bundle(); p.putString("id", id); p.putFloat("pct", pct == null ? 0 : pct); p.putString("linea", linea == null ? "" : linea);
                responder(a, PROGRESO, p);
                return Unit.INSTANCE;
            });
            File elegido = null;
            File[] hechos = carpeta.listFiles();
            if (hechos != null) for (File f : hechos) if (f.isFile() && !f.getName().endsWith(".part") && (elegido == null || f.length() > elegido.length())) elegido = f;
            if (elegido == null) throw new Exception("yt-dlp terminó sin archivo.");
            String archivo = "ytdl-" + id + "-" + elegido.getName().replace('/', '_');
            File destino = new File(ArchivosProvider.carpeta(this), archivo);
            if (!elegido.renameTo(destino)) throw new Exception("No pude guardar el archivo.");
            Bundle ok = new Bundle();
            ok.putString("id", id); ok.putString("nombre", elegido.getName()); ok.putString("archivo", archivo); ok.putLong("bytes", destino.length());
            responder(a, LISTO, ok);
        } catch (YoutubeDL.CanceledException e) {
            Bundle b = new Bundle(); b.putString("id", id); b.putString("error", "Cancelada."); responder(a, ERROR, b);
        } catch (Throwable e) {
            String msj = e.getMessage() == null ? e.toString() : e.getMessage();
            String corto = msj;
            for (String l : msj.split("\n")) if (l.contains("ERROR")) corto = l.replace("ERROR:", "").trim();
            Bundle b = new Bundle(); b.putString("id", id); b.putString("error", corto.length() > 300 ? corto.substring(0, 300) : corto); responder(a, ERROR, b);
        } finally {
            borrar(carpeta);
        }
    }

    private static void borrar(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.listFiles();
        if (l != null) for (File x : l) borrar(x);
        f.delete();
    }
}
