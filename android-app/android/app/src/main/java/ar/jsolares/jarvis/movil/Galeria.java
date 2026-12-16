package ar.jsolares.jarvis.movil;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;

/**
 * La carpeta "Jarvis" del celular, que se ve en la Galería y en Archivos:
 *  - fotos y videos → Imágenes/Jarvis (un álbum "Jarvis" en la Galería)
 *  - audios → Música/Jarvis
 *  - el resto → Descargas/Jarvis
 * Android 10 o más nuevo (con MediaStore, sin pedir permisos). En los más viejos no se usa.
 */
final class Galeria {
    private Galeria() { }

    static boolean disponible() { return Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q; }

    static String carpetaDe(String mime) {
        String m = mime == null ? "" : mime;
        if (m.startsWith("image/") || m.startsWith("video/")) return Environment.DIRECTORY_PICTURES + "/Jarvis";
        if (m.startsWith("audio/")) return Environment.DIRECTORY_MUSIC + "/Jarvis";
        return Environment.DIRECTORY_DOWNLOADS + "/Jarvis";
    }

    private static Uri coleccion(String mime) {
        String m = mime == null ? "" : mime;
        String vol = MediaStore.VOLUME_EXTERNAL_PRIMARY;
        if (m.startsWith("image/")) return MediaStore.Images.Media.getContentUri(vol);
        if (m.startsWith("video/")) return MediaStore.Video.Media.getContentUri(vol);
        if (m.startsWith("audio/")) return MediaStore.Audio.Media.getContentUri(vol);
        return MediaStore.Downloads.getContentUri(vol);
    }

    /** Crea el archivo (todavía "pendiente": no aparece hasta terminar). */
    static Uri crear(Context c, String nombre, String mime) throws Exception {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre);
        v.put(MediaStore.MediaColumns.MIME_TYPE, mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, carpetaDe(mime));
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        Uri u = c.getContentResolver().insert(coleccion(mime), v);
        if (u == null) throw new Exception("Android no dejó crear el archivo.");
        return u;
    }

    /** Listo: ya se ve en la Galería. */
    static void terminar(Context c, Uri u) {
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.IS_PENDING, 0);
        c.getContentResolver().update(u, v, null, null);
    }

    static void borrar(Context c, Uri u) {
        try { c.getContentResolver().delete(u, null, null); } catch (Exception ignorada) { }
    }

    static String mimeDe(String nombre, String mime) {
        if (mime != null && !mime.isEmpty() && !mime.startsWith("application/octet")) return mime.split(";")[0].trim();
        String n = nombre == null ? "" : nombre.toLowerCase();
        if (n.endsWith(".mp4") || n.endsWith(".m4v")) return "video/mp4";
        if (n.endsWith(".webm")) return "video/webm";
        if (n.endsWith(".mkv")) return "video/x-matroska";
        if (n.endsWith(".mov")) return "video/quicktime";
        if (n.endsWith(".mp3")) return "audio/mpeg";
        if (n.endsWith(".m4a")) return "audio/mp4";
        if (n.endsWith(".opus") || n.endsWith(".ogg")) return "audio/ogg";
        if (n.endsWith(".wav")) return "audio/wav";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".gif")) return "image/gif";
        if (n.endsWith(".webp")) return "image/webp";
        if (n.endsWith(".pdf")) return "application/pdf";
        return "application/octet-stream";
    }

    static ContentResolver cr(Context c) { return c.getContentResolver(); }
}
