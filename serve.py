"""Servidor local da prévia, sem cache (o navegador sempre pega a versão mais nova).

Uso:  python3 serve.py        -> http://localhost:5173
      python3 serve.py 8080   -> http://localhost:8080
"""
import functools
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
root = os.path.dirname(os.path.abspath(__file__))
handler = functools.partial(NoCacheHandler, directory=root)
print(f"Prévia da Maria Clara Aromas em http://localhost:{port}  (Ctrl+C para parar)")
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
