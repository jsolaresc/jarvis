package ar.jsolares.jarvis.movil;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;

import androidx.activity.result.ActivityResult;
import androidx.media3.common.Effect;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.audio.SonicAudioProcessor;
import androidx.media3.effect.Crop;
import androidx.media3.effect.SpeedChangeEffect;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.Effects;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.ProgressHolder;
import androidx.media3.transformer.Transformer;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.yausername.ffmpeg.FFmpeg;
import com.yausername.youtubedl_android.YoutubeDL;
import com.yausername.youtubedl_android.YoutubeDLRequest;

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import kotlin.Unit;

/**
 * Lo que el celular hace solo, sin la PC:
 * - Editar videos (recortar, 9:16 o 1:1 con encuadre, velocidad, sin sonido) con Media3 Transformer, del propio teléfono.
 * - Descargar videos y audios con yt-dlp (youtubedl-android), directo al celular.
 * Los resultados quedan en la carpeta de trabajo de la app (cache/trabajo) y la app web los lee por
 * https://localhost/trabajo/&lt;nombre&gt; (ver JarvisWebViewClient), para guardarlos entre sus archivos.
 */
@CapacitorPlugin(name = "JarvisMedios")
public class JarvisMediosPlugin extends Plugin {
    private static final ExecutorService DESCARGAS = Executors.newSingleThreadExecutor();
    private static volatile boolean ytdlListo = false;
    private final Handler principal = new Handler(Looper.getMainLooper());

    static File carpetaTrabajo(android.content.Context c) {
        File f = new File(c.getCacheDir(), "trabajo");
        f.mkdirs();
        return f;
    }

    // ---------- Elegir un video del teléfono (galería, Descargas, WhatsApp…) ----------
    @PluginMethod
    public void elegirVideo(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("video/*");
        startActivityForResult(call, i, "alElegirVideo");
    }

    @ActivityCallback
    private void alElegirVideo(PluginCall call, ActivityResult r) {
        if (call == null) return;
        if (r.getResultCode() != Activity.RESULT_OK || r.getData() == null || r.getData().getData() == null) { call.reject("No elegiste ningún video.", "CANCELADO"); return; }
        Uri uri = r.getData().getData();
        try { getContext().getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignorada) { }
        JSObject res = new JSObject();
        res.put("uri", uri.toString());
        String nombre = "video.mp4"; long bytes = 0;
        try (Cursor c = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int n = c.getColumnIndex(OpenableColumns.DISPLAY_NAME); int t = c.getColumnIndex(OpenableColumns.SIZE);
                if (n >= 0 && c.getString(n) != null) nombre = c.getString(n);
                if (t >= 0) bytes = c.getLong(t);
            }
        } catch (Exception ignorada) { }
        res.put("nombre", nombre);
        res.put("bytes", bytes);
        call.resolve(res);
    }

    private Uri origenDe(String origen) {
        if (origen.startsWith("temp:")) {
            File f = new File(carpetaTrabajo(getContext()), new File(origen.substring(5)).getName());
            return Uri.fromFile(f);
        }
        return Uri.parse(origen);
    }

    // ---------- Editar un video ----------
    @PluginMethod
    public void editarVideo(PluginCall call) {
        String origen = call.getString("origen", "");
        if (origen.isEmpty()) { call.reject("¿Qué video?"); return; }
        final Uri uri = origenDe(origen);
        final double desde = call.getDouble("desde", 0.0);
        final double hasta = call.getDouble("hasta", 0.0);
        final String formato = call.getString("formato", "original");
        final float encuadre = Math.max(0f, Math.min(1f, call.getFloat("encuadre", 0.5f)));
        final float velocidad = call.getFloat("velocidad", 1f);
        final boolean sinAudio = Boolean.TRUE.equals(call.getBoolean("sinAudio", false));
        final String id = call.getString("id", UUID.randomUUID().toString());
        final File salida = new File(carpetaTrabajo(getContext()), "editado-" + id + ".mp4");

        // Medidas del video tal como se ve (con la rotación aplicada), para el recorte 9:16 o 1:1.
        int ancho = 0, alto = 0;
        MediaMetadataRetriever m = new MediaMetadataRetriever();
        try {
            m.setDataSource(getContext(), uri);
            ancho = Integer.parseInt(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH));
            alto = Integer.parseInt(m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT));
            String rot = m.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);
            if ("90".equals(rot) || "270".equals(rot)) { int x = ancho; ancho = alto; alto = x; }
        } catch (Exception e) {
            call.reject("No pude abrir ese video.");
            return;
        } finally { try { m.release(); } catch (Exception ignorada) { } }

        List<Effect> video = new ArrayList<>();
        List<AudioProcessor> audio = new ArrayList<>();
        float proporcion = "vertical".equals(formato) ? 9f / 16f : "cuadrado".equals(formato) ? 1f : 0f;
        if (proporcion > 0 && ancho > 0 && alto > 0) {
            float actual = (float) ancho / alto;
            if (actual > proporcion) { // sobra de ancho: se corta a los costados, con el encuadre de izquierda a derecha
                float w = proporcion / actual; // fracción del ancho que queda
                float izq = -1f + 2f * encuadre * (1f - w);
                video.add(new Crop(izq, izq + 2f * w, -1f, 1f));
            } else if (actual < proporcion) { // sobra de alto: se corta arriba y abajo, centrado
                float h = actual / proporcion;
                video.add(new Crop(-1f, 1f, -h, h));
            }
        }
        if (velocidad > 0 && Math.abs(velocidad - 1f) > 0.01f) {
            video.add(new SpeedChangeEffect(velocidad));
            SonicAudioProcessor s = new SonicAudioProcessor();
            s.setSpeed(velocidad);
            s.setPitch(1f);
            audio.add(s);
        }

        MediaItem.Builder mi = new MediaItem.Builder().setUri(uri);
        if (hasta > desde) {
            mi.setClippingConfiguration(new MediaItem.ClippingConfiguration.Builder()
                .setStartPositionMs((long) (desde * 1000)).setEndPositionMs((long) (hasta * 1000)).build());
        }
        final EditedMediaItem editado = new EditedMediaItem.Builder(mi.build())
            .setRemoveAudio(sinAudio)
            .setEffects(new Effects(audio, video))
            .build();

        principal.post(() -> {
            final Transformer[] t = new Transformer[1];
            t[0] = new Transformer.Builder(getContext())
                .setVideoMimeType(MimeTypes.VIDEO_H264)
                .setAudioMimeType(MimeTypes.AUDIO_AAC)
                .addListener(new Transformer.Listener() {
                    @Override
                    public void onCompleted(Composition composition, ExportResult r) {
                        JSObject res = new JSObject();
                        res.put("temp", salida.getName());
                        res.put("bytes", salida.length());
                        call.resolve(res);
                    }

                    @Override
                    public void onError(Composition composition, ExportResult r, ExportException e) {
                        salida.delete();
                        call.reject("No pude editar el video: " + e.getMessage());
                    }
                })
                .build();
            t[0].start(editado, salida.getAbsolutePath());
            // Avance, cada medio segundo, mientras trabaja.
            final ProgressHolder p = new ProgressHolder();
            principal.postDelayed(new Runnable() {
                @Override public void run() {
                    int estado = t[0].getProgress(p);
                    if (estado == Transformer.PROGRESS_STATE_NOT_STARTED) return; // terminó
                    if (estado == Transformer.PROGRESS_STATE_AVAILABLE) notifyListeners("videoProgreso", new JSObject().put("id", id).put("pct", p.progress));
                    principal.postDelayed(this, 500);
                }
            }, 500);
        });
    }

    @PluginMethod
    public void borrarTemp(PluginCall call) {
        String n = new File(call.getString("nombre", "")).getName();
        if (!n.isEmpty()) new File(carpetaTrabajo(getContext()), n).delete();
        call.resolve();
    }

    // ---------- Descargar con yt-dlp en el celular ----------
    private void prepararYtdl() throws Exception {
        if (ytdlListo) return;
        YoutubeDL.getInstance().init(getContext().getApplicationContext());
        FFmpeg.getInstance().init(getContext().getApplicationContext());
        ytdlListo = true;
    }

    @PluginMethod
    public void ytdlDescargar(PluginCall call) {
        final String url = call.getString("url", "");
        if (!url.startsWith("https://") && !url.startsWith("http://")) { call.reject("Ese link no sirve."); return; }
        final String modo = "audio".equals(call.getString("modo", "video")) ? "audio" : "video";
        final String calidad = call.getString("calidad", "1080").replaceAll("[^0-9]", "");
        final String id = call.getString("id", UUID.randomUUID().toString());
        DESCARGAS.execute(() -> {
            File carpeta = new File(carpetaTrabajo(getContext()), "ytdl-" + id);
            try {
                notifyListeners("ytdlProgreso", new JSObject().put("id", id).put("pct", 0).put("linea", "Preparando…"));
                prepararYtdl();
                carpeta.mkdirs();
                YoutubeDLRequest r = new YoutubeDLRequest(url);
                r.addOption("--no-playlist");
                r.addOption("--no-mtime");
                r.addOption("-o", carpeta.getAbsolutePath() + "/%(title).90B.%(ext)s");
                if ("audio".equals(modo)) {
                    r.addOption("-x");
                    r.addOption("--audio-format", "mp3");
                    r.addOption("--audio-quality", "0");
                } else {
                    String h = calidad.isEmpty() ? "1080" : calidad;
                    r.addOption("-f", "bv*[height<=" + h + "][ext=mp4]+ba[ext=m4a]/b[height<=" + h + "][ext=mp4]/bv*[height<=" + h + "]+ba/b");
                    r.addOption("--merge-output-format", "mp4");
                }
                YoutubeDL.getInstance().execute(r, id, false, (Float pct, Long eta, String linea) -> {
                    notifyListeners("ytdlProgreso", new JSObject().put("id", id).put("pct", pct == null ? 0 : pct).put("linea", linea == null ? "" : linea));
                    return Unit.INSTANCE;
                });
                File[] hechos = carpeta.listFiles();
                File elegido = null;
                if (hechos != null) for (File f : hechos) if (f.isFile() && !f.getName().endsWith(".part") && (elegido == null || f.length() > elegido.length())) elegido = f;
                if (elegido == null) throw new Exception("yt-dlp terminó sin archivo.");
                // A la carpeta de trabajo, con un nombre sin carpetas, para que la app lo lea.
                File destino = new File(carpetaTrabajo(getContext()), "ytdl-" + id + "-" + elegido.getName());
                if (!elegido.renameTo(destino)) destino = elegido;
                borrar(carpeta);
                JSObject res = new JSObject();
                res.put("temp", destino.getName());
                res.put("nombre", elegido.getName());
                res.put("bytes", destino.length());
                call.resolve(res);
            } catch (YoutubeDL.CanceledException e) {
                borrar(carpeta);
                call.reject("Cancelada.", "CANCELADA");
            } catch (Throwable e) {
                borrar(carpeta);
                String m = e.getMessage() == null ? e.toString() : e.getMessage();
                // yt-dlp devuelve todo su error: alcanza con la última línea que diga ERROR.
                String corto = m;
                for (String l : m.split("\n")) if (l.contains("ERROR")) corto = l.replace("ERROR:", "").trim();
                call.reject(corto.length() > 300 ? corto.substring(0, 300) : corto);
            }
        });
    }

    private static void borrar(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.listFiles();
        if (l != null) for (File x : l) borrar(x);
        f.delete();
    }

    @PluginMethod
    public void ytdlCancelar(PluginCall call) {
        try { YoutubeDL.getInstance().destroyProcessById(call.getString("id", "")); } catch (Exception ignorada) { }
        call.resolve();
    }

    @PluginMethod
    public void ytdlActualizar(PluginCall call) {
        DESCARGAS.execute(() -> {
            try {
                prepararYtdl();
                YoutubeDL.UpdateStatus s = YoutubeDL.getInstance().updateYoutubeDL(getContext().getApplicationContext(), YoutubeDL.UpdateChannel._STABLE);
                JSObject res = new JSObject();
                res.put("estado", s == YoutubeDL.UpdateStatus.DONE ? "actualizado" : "al_dia");
                call.resolve(res);
            } catch (Throwable e) {
                call.reject("No pude actualizar yt-dlp: " + e.getMessage());
            }
        });
    }
}
