package ar.jsolares.jarvis.movil;

import android.app.Activity;
import android.content.ComponentName;
import android.content.ServiceConnection;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Message;
import android.os.Messenger;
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

import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Lo que el celular hace solo, sin la PC:
 * - Editar videos (recortar, 9:16 o 1:1 con encuadre, velocidad, sin sonido) con Media3 Transformer, del propio teléfono.
 * - Descargar videos y audios con yt-dlp, directo al celular, a través del extra "Jarvis Descargas" (app aparte, opcional).
 * Los resultados quedan en la carpeta de trabajo de la app (cache/trabajo) y la app web los lee por
 * https://localhost/trabajo/&lt;nombre&gt; (ver JarvisWebViewClient), para guardarlos entre sus archivos.
 */
@CapacitorPlugin(name = "JarvisMedios")
public class JarvisMediosPlugin extends Plugin {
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

    // ---------- La carpeta "Jarvis" del celular (se ve en la Galería) ----------
    // Lo que llega al celular (de la PC, de yt-dlp, un video editado) se guarda ahí directamente, sin pasar por la
    // página: se baja de la PC con su dirección y su token, o se copia de la carpeta de trabajo.
    private static final ExecutorService GUARDAR = java.util.concurrent.Executors.newFixedThreadPool(2);

    @PluginMethod
    public void guardarPublico(PluginCall call) {
        if (!Galeria.disponible()) { call.reject("Hace falta Android 10 o más nuevo.", "SIN_GALERIA"); return; }
        final String id = call.getString("id", UUID.randomUUID().toString());
        final String origen = call.getString("origen", "");
        final String url = call.getString("url", "");
        final JSObject cabeceras = call.getObject("cabeceras", new JSObject());
        final String nombre = call.getString("nombre", "archivo").replaceAll("[\\\\/:*?\"<>|]", "_");
        final String mimePedido = call.getString("mime", "");
        GUARDAR.execute(() -> {
            Uri destino = null;
            java.io.InputStream in = null; java.net.HttpURLConnection con = null; File temp = null;
            try {
                long total = 0; String mime = mimePedido;
                if (origen.startsWith("trabajo:")) {
                    temp = new File(carpetaTrabajo(getContext()), new File(origen.substring(8)).getName());
                    if (!temp.isFile()) throw new Exception("El archivo ya no está.");
                    in = new java.io.FileInputStream(temp); total = temp.length();
                } else {
                    if (!url.startsWith("http://") && !url.startsWith("https://")) throw new Exception("Dirección inválida.");
                    con = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                    con.setConnectTimeout(10000); con.setReadTimeout(60000);
                    java.util.Iterator<String> k = cabeceras.keys();
                    while (k.hasNext()) { String n = k.next(); con.setRequestProperty(n, cabeceras.getString(n)); }
                    int st = con.getResponseCode();
                    if (st == 404) throw new Exception("El archivo ya no está en la PC.");
                    if (st >= 400) throw new Exception("La PC contestó " + st + ".");
                    in = con.getInputStream(); total = con.getContentLengthLong();
                    if (mime == null || mime.isEmpty()) mime = con.getContentType();
                }
                mime = Galeria.mimeDe(nombre, mime);
                destino = Galeria.crear(getContext(), nombre, mime);
                long n = 0; long ultimo = 0;
                try (java.io.OutputStream out = getContext().getContentResolver().openOutputStream(destino)) {
                    byte[] buf = new byte[256 * 1024];
                    for (int k2; (k2 = in.read(buf)) > 0; ) {
                        out.write(buf, 0, k2); n += k2;
                        long ahora = System.currentTimeMillis();
                        if (ahora - ultimo > 400) { ultimo = ahora; notifyListeners("publicoProgreso", new JSObject().put("id", id).put("n", n).put("total", total)); }
                    }
                }
                if (total > 0 && n != total) throw new Exception("Se cortó a mitad de camino. Probá de nuevo.");
                Galeria.terminar(getContext(), destino);
                if (temp != null) temp.delete();
                JSObject r = new JSObject();
                r.put("uri", destino.toString()); r.put("bytes", n); r.put("mime", mime); r.put("donde", Galeria.carpetaDe(mime));
                call.resolve(r);
            } catch (Exception e) {
                if (destino != null) Galeria.borrar(getContext(), destino);
                call.reject(e.getMessage() == null ? "No pude guardarlo." : e.getMessage());
            } finally {
                try { if (in != null) in.close(); } catch (Exception ignorada) { }
                if (con != null) con.disconnect();
            }
        });
    }

    @PluginMethod
    public void borrarPublico(PluginCall call) {
        String u = call.getString("uri", "");
        if (u.startsWith("content://media/")) Galeria.borrar(getContext(), Uri.parse(u));
        call.resolve();
    }

    @PluginMethod
    public void borrarTemp(PluginCall call) {
        String n = new File(call.getString("nombre", "")).getName();
        if (!n.isEmpty()) new File(carpetaTrabajo(getContext()), n).delete();
        call.resolve();
    }

    // ---------- Descargar con yt-dlp en el celular: el extra "Jarvis Descargas" ----------
    // Es otra app (sin ícono) con yt-dlp y ffmpeg, firmada igual que Jarvis. Jarvis se conecta a su servicio y le pide
    // descargas por mensajes; el archivo terminado se lee por su ContentProvider. Si no está instalada, se ofrece instalarla.
    static final String EXTRA = "ar.jsolares.jarvis.descargas";
    static final int EXTRA_VERSION_MINIMA = 1; // subir junto con el versionCode del módulo :descargas cuando cambie
    private Messenger servicio;
    private boolean conectando = false;
    private final List<Message> pendientes = new ArrayList<>();
    private final Map<String, PluginCall> llamadas = new HashMap<>();

    private int versionExtra() {
        try {
            PackageInfo i = getContext().getPackageManager().getPackageInfo(EXTRA, 0);
            return (int) (Build.VERSION.SDK_INT >= 28 ? i.getLongVersionCode() : i.versionCode);
        } catch (PackageManager.NameNotFoundException e) { return 0; }
    }

    @PluginMethod
    public void extraEstado(PluginCall call) {
        int v = versionExtra();
        JSObject r = new JSObject();
        r.put("instalado", v > 0);
        r.put("version", v);
        r.put("viejo", v > 0 && v < EXTRA_VERSION_MINIMA);
        call.resolve(r);
    }

    private final Messenger respuestas = new Messenger(new Handler(Looper.getMainLooper()) {
        @Override public void handleMessage(Message m) {
            Bundle d = m.getData();
            String id = d.getString("id", "");
            switch (m.what) {
                case 10: notifyListeners("ytdlProgreso", new JSObject().put("id", id).put("pct", d.getFloat("pct", 0)).put("linea", d.getString("linea", ""))); break;
                case 11: { PluginCall c = llamadas.remove(id); if (c != null) traerDelExtra(c, d); break; }
                case 12: { PluginCall c = llamadas.remove(id); if (c != null) c.reject(d.getString("error", "No se pudo.")); break; }
                case 13: { PluginCall c = llamadas.remove(id); if (c != null) c.resolve(new JSObject().put("estado", d.getString("estado", "ok"))); break; }
                default: break;
            }
        }
    });

    private final ServiceConnection conexion = new ServiceConnection() {
        @Override public void onServiceConnected(ComponentName n, IBinder b) {
            servicio = new Messenger(b); conectando = false;
            for (Message m : pendientes) mandar(m);
            pendientes.clear();
        }
        @Override public void onServiceDisconnected(ComponentName n) {
            servicio = null;
            for (PluginCall c : llamadas.values()) c.reject("El extra de descargas se cerró. Probá de nuevo.");
            llamadas.clear();
        }
    };

    private void mandar(Message m) {
        if (servicio == null) {
            pendientes.add(m);
            if (!conectando) {
                conectando = true;
                Intent i = new Intent().setClassName(EXTRA, EXTRA + ".DescargasService");
                boolean ok = false;
                try { ok = getContext().bindService(i, conexion, android.content.Context.BIND_AUTO_CREATE | android.content.Context.BIND_IMPORTANT); } catch (SecurityException ignorada) { }
                if (!ok) {
                    conectando = false; pendientes.clear();
                    for (PluginCall c : llamadas.values()) c.reject("Falta el extra de descargas.", "SIN_EXTRA");
                    llamadas.clear();
                }
            }
            return;
        }
        m.replyTo = respuestas;
        try { servicio.send(m); } catch (Exception e) { servicio = null; pendientes.add(m); }
    }

    private boolean hayExtra(PluginCall call) {
        int v = versionExtra();
        if (v == 0) { call.reject("Falta el extra de descargas.", "SIN_EXTRA"); return false; }
        if (v < EXTRA_VERSION_MINIMA) { call.reject("Hay que actualizar el extra de descargas.", "EXTRA_VIEJO"); return false; }
        return true;
    }

    private void pedirAlExtra(PluginCall call, int que, String id, Bundle d) {
        llamadas.put(id, call);
        d.putString("id", id);
        Message m = Message.obtain(null, que);
        m.setData(d);
        m.replyTo = respuestas;
        mandar(m);
    }

    // El archivo listo en el extra se copia a la carpeta de trabajo de Jarvis (la app lo lee de ahí) y se borra del extra.
    private void traerDelExtra(PluginCall call, Bundle d) {
        final String archivo = d.getString("archivo", "");
        final String nombre = d.getString("nombre", archivo);
        new Thread(() -> {
            Uri u = Uri.parse("content://" + EXTRA + ".archivos/" + Uri.encode(archivo));
            File destino = new File(carpetaTrabajo(getContext()), archivo);
            try (InputStream in = getContext().getContentResolver().openInputStream(u); OutputStream out = new FileOutputStream(destino)) {
                byte[] buf = new byte[256 * 1024];
                for (int k; (k = in.read(buf)) > 0; ) out.write(buf, 0, k);
                getContext().getContentResolver().delete(u, null, null);
                JSObject r = new JSObject();
                r.put("temp", destino.getName());
                r.put("nombre", nombre);
                r.put("bytes", destino.length());
                call.resolve(r);
            } catch (Exception e) {
                destino.delete();
                call.reject("No pude traer lo que bajó el extra: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void ytdlDescargar(PluginCall call) {
        if (!hayExtra(call)) return;
        String url = call.getString("url", "");
        if (!url.startsWith("https://") && !url.startsWith("http://")) { call.reject("Ese link no sirve."); return; }
        Bundle d = new Bundle();
        d.putString("url", url);
        d.putString("modo", "audio".equals(call.getString("modo", "video")) ? "audio" : "video");
        d.putString("calidad", call.getString("calidad", "1080"));
        pedirAlExtra(call, 1, call.getString("id", UUID.randomUUID().toString()), d);
    }

    @PluginMethod
    public void ytdlCancelar(PluginCall call) {
        if (versionExtra() > 0) { Bundle d = new Bundle(); d.putString("id", call.getString("id", "")); Message m = Message.obtain(null, 2); m.setData(d); mandar(m); }
        call.resolve();
    }

    @PluginMethod
    public void ytdlActualizar(PluginCall call) {
        if (!hayExtra(call)) return;
        pedirAlExtra(call, 3, UUID.randomUUID().toString(), new Bundle());
    }

    // Quitar el extra: abre la pantalla de Android para desinstalarlo.
    @PluginMethod
    public void extraQuitar(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + EXTRA));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (servicio != null || conectando) { try { getContext().unbindService(conexion); } catch (Exception ignorada) { } }
        servicio = null;
    }
}
