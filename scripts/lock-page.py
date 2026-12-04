#!/usr/bin/env python3
"""Encrypt a case study's content into a password-locked page.

Usage:
  python3 scripts/lock-page.py .private/coveo-elevate.html work/coveo-elevate.html src/work/coveo-elevate.html

The first file is the plain <main> content (kept out of git in .private/).
Every page after it must contain <script type="text/plain" id="locked-payload">…</script>;
its contents are replaced with the encrypted copy, which page-lock.js decrypts in the browser.
The password comes from LOCK_PASSWORD, or is asked for.

Scheme (matched by page-lock.js): PBKDF2-SHA256, 250000 iterations, 16-byte random salt,
48 bytes out = AES-256 key + CBC IV. The plaintext starts with a marker so a wrong
password is recognised.
"""
import base64, getpass, hashlib, os, re, subprocess, sys

ITERATIONS = 250000
MARKER = "page-lock:ok\n"


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    source, pages = sys.argv[1], sys.argv[2:]
    password = os.environ.get("LOCK_PASSWORD") or getpass.getpass("Password: ")
    plain = (MARKER + open(source, encoding="utf-8").read()).encode()
    salt = os.urandom(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS, 48)
    cipher = subprocess.run(
        ["openssl", "enc", "-aes-256-cbc", "-K", derived[:32].hex(), "-iv", derived[32:].hex()],
        input=plain, capture_output=True, check=True,
    ).stdout
    payload = base64.b64encode(salt).decode() + ":" + base64.b64encode(cipher).decode()
    pattern = re.compile(r'(<script type="text/plain" id="locked-payload">)[^<]*(</script>)')
    for page in pages:
        html = open(page, encoding="utf-8").read()
        html, count = pattern.subn(lambda m: m.group(1) + payload + m.group(2), html)
        if count != 1:
            sys.exit(f"{page}: expected one locked-payload script, found {count}")
        open(page, "w", encoding="utf-8").write(html)
        print(f"Locked {page}")


if __name__ == "__main__":
    main()
