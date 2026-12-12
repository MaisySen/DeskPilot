import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.cert.X509Certificate;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.jar.JarFile;

/** Verify all bundle payload entries against a trusted SHA-256 signer digest. */
class VerifyBundle {
    public static void main(String[] args) throws Exception {
        if (args.length != 2 || !args[1].matches("[a-fA-F0-9]{64}"))
            throw new IllegalArgumentException("Usage: java VerifyBundle.java bundle.aab signerSha256");
        var names = new HashSet<String>();
        try (var jar = new JarFile(args[0], true)) {
            var entries = jar.entries();
            while (entries.hasMoreElements()) {
                var entry = entries.nextElement();
                var name = entry.getName();
                if (!names.add(name)) throw new SecurityException("Duplicate entry " + name);
                if (entry.isDirectory() || name.matches("(?i)META-INF/(MANIFEST[.]MF|[^/]+[.](SF|RSA|DSA|EC))"))
                    continue;
                try (var stream = jar.getInputStream(entry)) {
                    stream.transferTo(OutputStream.nullOutputStream());
                }
                var signers = entry.getCodeSigners();
                if (signers == null || signers.length != 1) throw new SecurityException("Invalid signer count " + name);
                var cert = (X509Certificate) signers[0].getSignerCertPath().getCertificates().get(0);
                cert.checkValidity();
                var digest = MessageDigest.getInstance("SHA-256").digest(cert.getEncoded());
                if (!HexFormat.of().formatHex(digest).equalsIgnoreCase(args[1]))
                    throw new SecurityException("Unexpected certificate " + name);
            }
        }
        for (String required : new String[]{"BundleConfig.pb", "base/manifest/AndroidManifest.xml",
                "base/dex/classes.dex", "base/assets/PRIVACY.md", "base/assets/licenses/Upstream-MIT"})
            if (!names.contains(required)) throw new SecurityException("Missing " + required);
        System.out.println("Verified bundle payload signatures, privacy policy and MIT notice.");
    }
}
