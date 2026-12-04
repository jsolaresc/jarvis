package ar.jsolares.jarvis.movil;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.SpeechService;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.Locale;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Hablarle a Jarvis desde el celular:
 * - escuchar(): el reconocimiento de voz de Android (en castellano). Va mandando "vozParcial" mientras hablás
 *   y termina con el texto final. dejarDeEscuchar() corta.
 * - hablar(): lee una respuesta en voz alta con la voz del celular. callar() la corta.
 * - vigilia(): "Che Jarvis" con la app abierta. Un reconocedor sin internet (Vosk) que solo distingue el nombre;
 *   cuando lo oye avisa "cheJarvis" y la app escucha el pedido con el reconocimiento de siempre.
 *   La primera vez baja el modelo (~40 MB).
 */
@CapacitorPlugin(name = "JarvisVoz", permissions = {
        @Permission(strings = {Manifest.permission.RECORD_AUDIO}, alias = "microfono")
})
public class JarvisVozPlugin extends Plugin {
    private SpeechRecognizer reconocedor;
    private PluginCall llamada;
    private TextToSpeech tts;
    private boolean ttsListo = false;
    private final Handler principal = new Handler(Looper.getMainLooper());

    @PluginMethod
    public void disponible(PluginCall call) {
        JSObject r = new JSObject();
        r.put("escuchar", SpeechRecognizer.isRecognitionAvailable(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void escuchar(PluginCall call) {
        if (getPermissionState("microfono") != PermissionState.GRANTED) {
            requestPermissionForAlias("microfono", call, "alPermiso");
            return;
        }
        empezar(call);
    }

    @PermissionCallback
    private void alPermiso(PluginCall call) {
        if (getPermissionState("microfono") == PermissionState.GRANTED) empezar(call);
        else call.reject("Sin permiso para usar el micrófono.", "SIN_PERMISO");
    }

    private void empezar(PluginCall call) {
        principal.post(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(getContext())) { call.reject("Este celular no tiene reconocimiento de voz.", "NO_DISPONIBLE"); return; }
            terminar(null);
            llamada = call;
            call.setKeepAlive(true);
            reconocedor = SpeechRecognizer.createSpeechRecognizer(getContext());
            reconocedor.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle b) { notifyListeners("vozEstado", new JSObject().put("estado", "escuchando")); }
                @Override public void onBeginningOfSpeech() { notifyListeners("vozEstado", new JSObject().put("estado", "hablando")); }
                @Override public void onRmsChanged(float rms) { notifyListeners("vozNivel", new JSObject().put("nivel", rms)); }
                @Override public void onBufferReceived(byte[] b) {}
                @Override public void onEndOfSpeech() { notifyListeners("vozEstado", new JSObject().put("estado", "pensando")); }
                @Override public void onError(int error) {
                    String texto;
                    switch (error) {
                        case SpeechRecognizer.ERROR_NO_MATCH: case SpeechRecognizer.ERROR_SPEECH_TIMEOUT: texto = "No te escuché."; break;
                        case SpeechRecognizer.ERROR_NETWORK: case SpeechRecognizer.ERROR_NETWORK_TIMEOUT: texto = "El reconocimiento de voz necesita internet."; break;
                        case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS: texto = "Sin permiso para usar el micrófono."; break;
                        case SpeechRecognizer.ERROR_RECOGNIZER_BUSY: texto = "El micrófono está ocupado."; break;
                        default: texto = "No pude escuchar (" + error + ").";
                    }
                    terminar(texto);
                }
                @Override public void onResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    PluginCall c = llamada;
                    llamada = null;
                    limpiar();
                    if (c == null) return;
                    if (r == null || r.isEmpty()) { c.reject("No te escuché.", "NADA"); return; }
                    c.resolve(new JSObject().put("texto", r.get(0)));
                }
                @Override public void onPartialResults(Bundle b) {
                    ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (r != null && !r.isEmpty()) notifyListeners("vozParcial", new JSObject().put("texto", r.get(0)));
                }
                @Override public void onEvent(int t, Bundle b) {}
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("idioma", "es-AR"));
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            reconocedor.startListening(i);
        });
    }

    private void limpiar() {
        if (reconocedor != null) { try { reconocedor.destroy(); } catch (Exception ignored) {} reconocedor = null; }
    }

    private void terminar(String error) {
        PluginCall c = llamada;
        llamada = null;
        if (reconocedor != null) { try { reconocedor.cancel(); } catch (Exception ignored) {} }
        limpiar();
        if (c != null) { if (error != null) c.reject(error, "ERROR"); else c.resolve(new JSObject().put("texto", "")); }
    }

    @PluginMethod
    public void dejarDeEscuchar(PluginCall call) {
        principal.post(() -> {
            if (reconocedor != null) { try { reconocedor.stopListening(); } catch (Exception ignored) {} }
            call.resolve();
        });
    }

    @PluginMethod
    public void hablar(PluginCall call) {
        String texto = call.getString("texto", "");
        if (texto == null || texto.trim().isEmpty()) { call.resolve(); return; }
        if (tts == null) {
            tts = new TextToSpeech(getContext(), (estado) -> {
                ttsListo = estado == TextToSpeech.SUCCESS;
                if (ttsListo) { tts.setLanguage(new Locale("es", "AR")); decir(texto); }
            });
        } else if (ttsListo) decir(texto);
        call.resolve();
    }

    private void decir(String texto) { tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "jarvis"); }

    @PluginMethod
    public void callar(PluginCall call) {
        if (tts != null) tts.stop();
        call.resolve();
    }

    // ---------- "Che Jarvis" con la app abierta ----------
    private static final String MODELO_URL = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip";
    private static Model modelo;
    private SpeechService vigilia;
    private Recognizer reconocedorVigilia;

    private File carpetaModelo() { return new File(getContext().getFilesDir(), "vosk-jarvis"); }

    @PluginMethod
    public void vigilia(PluginCall call) {
        boolean activo = Boolean.TRUE.equals(call.getBoolean("activo", false));
        if (!activo) { pararVigilia(); call.resolve(); return; }
        if (getPermissionState("microfono") != PermissionState.GRANTED) { requestPermissionForAlias("microfono", call, "alPermisoVigilia"); return; }
        arrancarVigilia(call);
    }

    @PermissionCallback
    private void alPermisoVigilia(PluginCall call) {
        if (getPermissionState("microfono") == PermissionState.GRANTED) arrancarVigilia(call);
        else call.reject("Sin permiso para usar el micrófono.", "SIN_PERMISO");
    }

    private void arrancarVigilia(PluginCall call) {
        new Thread(() -> {
            try {
                if (modelo == null) {
                    File c = carpetaModelo();
                    if (!new File(c, "listo").exists()) bajarModelo(c);
                    modelo = new Model(new File(c, "modelo").getAbsolutePath());
                }
                principal.post(() -> {
                    try {
                        pararVigilia();
                        // Solo estas palabras: cualquier otra cosa sale como [unk] y se ignora.
                        reconocedorVigilia = new Recognizer(modelo, 16000.0f, "[\"hey jarvis\", \"jarvis\", \"ok jarvis\", \"[unk]\"]");
                        reconocedorVigilia.setWords(true);
                        vigilia = new SpeechService(reconocedorVigilia, 16000.0f);
                        vigilia.startListening(new org.vosk.android.RecognitionListener() {
                            @Override public void onPartialResult(String h) { }
                            @Override public void onResult(String h) { revisar(h); }
                            @Override public void onFinalResult(String h) { revisar(h); }
                            @Override public void onError(Exception e) { notifyListeners("vigiliaEstado", new JSObject().put("estado", "error").put("texto", String.valueOf(e.getMessage()))); }
                            @Override public void onTimeout() { }
                        });
                        call.resolve(new JSObject().put("activo", true));
                    } catch (Exception e) { call.reject("No pude escuchar: " + e.getMessage()); }
                });
            } catch (Exception e) {
                call.reject("No pude preparar \"Che Jarvis\": " + e.getMessage());
            }
        }).start();
    }

    // ¿Dijo el nombre, con confianza? (el promedio de las palabras que reconoció)
    private void revisar(String json) {
        try {
            JSONObject o = new JSONObject(json);
            String texto = o.optString("text", "");
            if (!texto.contains("jarvis")) return;
            JSONArray pal = o.optJSONArray("result");
            double conf = 1;
            if (pal != null) for (int i = 0; i < pal.length(); i++) if (pal.getJSONObject(i).optString("word").equals("jarvis")) conf = pal.getJSONObject(i).optDouble("conf", 1);
            if (conf < 0.85) return;
            notifyListeners("cheJarvis", new JSObject().put("texto", texto).put("conf", conf));
        } catch (Exception ignorada) { }
    }

    private void pararVigilia() {
        if (vigilia != null) { try { vigilia.stop(); vigilia.shutdown(); } catch (Exception ignorada) { } vigilia = null; }
        if (reconocedorVigilia != null) { try { reconocedorVigilia.close(); } catch (Exception ignorada) { } reconocedorVigilia = null; }
    }

    private void bajarModelo(File carpeta) throws Exception {
        notifyListeners("vigiliaEstado", new JSObject().put("estado", "bajando").put("pct", 0));
        File zip = new File(getContext().getCacheDir(), "vosk.zip");
        HttpURLConnection c = (HttpURLConnection) new URL(MODELO_URL).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(60000);
        long total = c.getContentLengthLong(); long n = 0; int ultimo = -1;
        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(zip)) {
            byte[] buf = new byte[65536];
            for (int k; (k = in.read(buf)) > 0; ) {
                out.write(buf, 0, k); n += k;
                int pct = total > 0 ? (int) (n * 100 / total) : 0;
                if (pct != ultimo && pct % 5 == 0) { ultimo = pct; notifyListeners("vigiliaEstado", new JSObject().put("estado", "bajando").put("pct", pct)); }
            }
        }
        File destino = new File(carpeta, "modelo");
        destino.mkdirs();
        try (ZipInputStream z = new ZipInputStream(new java.io.FileInputStream(zip))) {
            byte[] buf = new byte[65536];
            for (ZipEntry e; (e = z.getNextEntry()) != null; ) {
                String nombre = e.getName();
                int barra = nombre.indexOf('/');
                if (barra < 0) continue;
                String resto = nombre.substring(barra + 1); // sin la carpeta de arriba del zip
                if (resto.isEmpty() || resto.contains("..")) continue;
                File f = new File(destino, resto);
                if (e.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs();
                try (FileOutputStream out = new FileOutputStream(f)) { for (int k; (k = z.read(buf)) > 0; ) out.write(buf, 0, k); }
            }
        }
        zip.delete();
        new File(carpeta, "listo").createNewFile();
        notifyListeners("vigiliaEstado", new JSObject().put("estado", "listo"));
    }

    @Override
    protected void handleOnPause() { pararVigilia(); notifyListeners("vigiliaEstado", new JSObject().put("estado", "pausada")); }

    @Override
    protected void handleOnDestroy() {
        pararVigilia();
        terminar(null);
        if (tts != null) { tts.shutdown(); tts = null; }
    }
}
