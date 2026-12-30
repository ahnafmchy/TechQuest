"""Optional stable local origin for the portable app. Python 3.10+, stdlib."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

APP = Path(__file__).resolve().parent / "dist" / "index.html"


class LocalApp(BaseHTTPRequestHandler):
    """Serve only the bundled app. There are no writes or directory listings."""

    def serve_app(self, include_body=True):
        if self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}":
            return self.send_error(400)
        if self.path not in ("/", "/index.html"):
            return self.send_error(404)
        data = self.server.app
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        if include_body:
            self.wfile.write(data)

    def do_GET(self):
        self.serve_app()

    def do_HEAD(self):
        self.serve_app(False)

    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--port", type=int, default=49321)
    opts = parser.parse_args()
    if not 1024 <= opts.port <= 65535:
        parser.error("Choose a port between 1024 and 65535.")
    if not APP.is_file():
        parser.error("Run build.py first to regenerate dist/index.html.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", opts.port), LocalApp)
    except OSError as err:
        parser.error(f"{err}. Check for another running copy. Changing ports starts a separate browser profile for the app.")
    with server:
        server.app = APP.read_bytes()
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"TechQuest is available on this computer at {url}")
        print("Leave this window open. Press Control+C to stop.")
        if not opts.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("TechQuest stopped.")


if __name__ == "__main__":
    main()
