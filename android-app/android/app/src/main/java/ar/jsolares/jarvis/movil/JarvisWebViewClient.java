package ar.jsolares.jarvis.movil;

import android.content.SharedPreferences;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/**
 * Videos, audios y miniaturas de la PC: la app los pide como https://localhost/pc/api/... y acá se le piden a la PC
 * (con el "Range" del reproductor, para poder adelantar). Así el WebView los trata como propios: sin bloqueos por
 * venir de una dirección http de la red de casa.
 */
public class JarvisWebViewClient extends BridgeWebViewClient {
    private final SharedPreferences prefs;

    public JarvisWebViewClient(Bridge bridge) {
        super(bridge);
        prefs = bridge.getContext().getSharedPreferences(Avisos.PREFS, 0);
    }
    // Si el motor de la página (WebView) se cae o Android lo cierra por memoria, la app no se cierra entera:
    // queda anotado (Ajustes → Diagnóstico) y la pantalla se vuelve a cargar.
    @Override
    public boolean onRenderProcessGone(android.webkit.WebView view, android.webkit.RenderProcessGoneDetail detalle) {
        boolean choque = android.os.Build.VERSION.SDK_INT >= 26 && detalle != null && detalle.didCrash();
        Avisos.prefs(view.getContext()).edit()
            .putString("ultimoCierre", (choque ? "La pantalla de Jarvis se cayó" : "Android cerró la pantalla de Jarvis por falta de memoria") + "|" + System.currentTimeMillis())
            .apply();
        android.content.Context c = view.getContext();
        if (c instanceof android.app.Activity) {
            final android.app.Activity a = (android.app.Activity) c;
            a.runOnUiThread(a::recreate);
        }
        return true;
    }


    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri u = request.getUrl();
        String ruta = u.getPath();
        // Los archivos de la carpeta Jarvis (Galería): la app los muestra y reproduce desde acá (con "Range" para adelantar videos).
        if ("localhost".equals(u.getHost()) && "/publico".equals(ruta) && "GET".equalsIgnoreCase(request.getMethod())) {
            String cual = u.getQueryParameter("u");
            if (cual == null || !cual.startsWith("content://media/")) return new WebResourceResponse("text/plain", "utf-8", 400, "Bad Request", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
            try {
                Uri cu = Uri.parse(cual);
                android.content.ContentResolver cr = view.getContext().getContentResolver();
                long largo = -1;
                try (android.content.res.AssetFileDescriptor fd = cr.openAssetFileDescriptor(cu, "r")) { if (fd != null) largo = fd.getLength(); }
                String mime = cr.getType(cu); if (mime == null) mime = "application/octet-stream";
                Map<String, String> cab = new HashMap<>();
                cab.put("Accept-Ranges", "bytes");
                cab.put("Cache-Control", "no-store");
                java.io.InputStream in = cr.openInputStream(cu);
                String rango = request.getRequestHeaders() == null ? null : request.getRequestHeaders().get("Range");
                if (rango == null && request.getRequestHeaders() != null) rango = request.getRequestHeaders().get("range");
                if (rango != null && rango.startsWith("bytes=") && largo > 0) {
                    String[] p = rango.substring(6).split("-", 2);
                    long desde = p[0].isEmpty() ? 0 : Long.parseLong(p[0].trim());
                    long hasta = p.length > 1 && !p[1].trim().isEmpty() ? Math.min(largo - 1, Long.parseLong(p[1].trim())) : largo - 1;
                    long saltar = desde; while (saltar > 0) { long s2 = in.skip(saltar); if (s2 <= 0) break; saltar -= s2; }
                    final long cuantos = hasta - desde + 1;
                    final java.io.InputStream base = in;
                    java.io.InputStream limitado = new java.io.FilterInputStream(base) {
                        long quedan = cuantos;
                        @Override public int read() throws java.io.IOException { if (quedan <= 0) return -1; int b = super.read(); if (b >= 0) quedan--; return b; }
                        @Override public int read(byte[] b, int off, int len) throws java.io.IOException { if (quedan <= 0) return -1; int r = super.read(b, off, (int) Math.min(len, quedan)); if (r > 0) quedan -= r; return r; }
                    };
                    cab.put("Content-Range", "bytes " + desde + "-" + hasta + "/" + largo);
                    cab.put("Content-Length", String.valueOf(cuantos));
                    return new WebResourceResponse(mime, null, 206, "Partial Content", cab, limitado);
                }
                if (largo > 0) cab.put("Content-Length", String.valueOf(largo));
                return new WebResourceResponse(mime, null, 200, "OK", cab, in);
            } catch (Exception e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
            }
        }
        // Lo que hizo el celular (un video editado, una descarga de yt-dlp): la app lo lee de acá y lo guarda entre sus archivos.
        if ("localhost".equals(u.getHost()) && ruta != null && ruta.startsWith("/trabajo/") && "GET".equalsIgnoreCase(request.getMethod())) {
            java.io.File f = new java.io.File(JarvisMediosPlugin.carpetaTrabajo(view.getContext()), new java.io.File(Uri.decode(ruta.substring(9))).getName());
            try {
                if (!f.isFile()) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
                Map<String, String> cab = new HashMap<>();
                cab.put("Content-Length", String.valueOf(f.length()));
                cab.put("Cache-Control", "no-store");
                String n = f.getName().toLowerCase();
                String mime = n.endsWith(".mp3") ? "audio/mpeg" : n.endsWith(".m4a") ? "audio/mp4" : n.endsWith(".webm") ? "video/webm" : n.endsWith(".mkv") ? "video/x-matroska" : n.endsWith(".opus") ? "audio/ogg" : "video/mp4";
                return new WebResourceResponse(mime, null, 200, "OK", cab, new java.io.FileInputStream(f));
            } catch (Exception e) {
                return new WebResourceResponse("text/plain", "utf-8", 500, "Error", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
            }
        }
        if ("localhost".equals(u.getHost()) && ruta != null && ruta.startsWith("/pc/api/") && "GET".equalsIgnoreCase(request.getMethod())) {
            String base = prefs.getString("base", "");
            String resto = u.getEncodedPath().substring(3) + (u.getEncodedQuery() != null ? "?" + u.getEncodedQuery() : "");
            // En casa, la dirección de la red; si no contesta (estás afuera), la pública de Tailscale.
            WebResourceResponse r = base.isEmpty() ? null : traer(base + resto, request.getRequestHeaders());
            String publica = prefs.getString("publica", "");
            if ((r == null || r.getStatusCode() == 502) && publica.startsWith("https://")) r = traer(publica + resto, request.getRequestHeaders());
            if (r != null) return r;
        }
        return super.shouldInterceptRequest(view, request);
    }

    private WebResourceResponse traer(String url, Map<String, String> pedidas) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(4000);
            c.setReadTimeout(30000);
            for (Map.Entry<String, String> h : pedidas.entrySet()) {
                if ("range".equalsIgnoreCase(h.getKey())) c.setRequestProperty("Range", h.getValue());
            }
            int codigo = c.getResponseCode();
            InputStream cuerpo = codigo >= 400 ? c.getErrorStream() : c.getInputStream();
            if (cuerpo == null) cuerpo = new ByteArrayInputStream(new byte[0]);
            String tipo = c.getContentType() != null ? c.getContentType() : "application/octet-stream";
            String mime = tipo.split(";")[0].trim();
            Map<String, String> cab = new HashMap<>();
            for (String k : new String[]{"Content-Length", "Content-Range", "Accept-Ranges", "Cache-Control"}) {
                String v = c.getHeaderField(k);
                if (v != null) cab.put(k, v);
            }
            String frase = codigo == 206 ? "Partial Content" : codigo == 200 ? "OK" : codigo == 404 ? "Not Found" : "Error";
            return new WebResourceResponse(mime, null, codigo, frase, cab, cuerpo);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 502, "Bad Gateway", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }
    }
}
