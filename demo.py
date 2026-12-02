"""Server demo lokal. Jalankan: python demo.py"""
import argparse
import json
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

class Demo(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path != '/demo-time':
            return super().do_GET()
        body = json.dumps({'time': datetime.now(timezone.utc).isoformat()}).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    port = parser.parse_args().port
    print(f'Buka http://localhost:{port} lalu pilih akun Mode Demo.', flush=True)
    handler = partial(Demo, directory=str(Path(__file__).resolve().parent / 'web'))
    try:
        ThreadingHTTPServer(('127.0.0.1', port), handler).serve_forever()
    except KeyboardInterrupt:
        pass

