"""Exercise the optional local request handler in memory without starting a server."""
import io
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest import TestCase, main

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from launch import LocalApp


def request(method="GET", path="/", host="127.0.0.1:49321"):
    stream = io.BytesIO(f"{method} {path} HTTP/1.1\r\nHost: {host}\r\n\r\n".encode())
    output = io.BytesIO()
    sock = SimpleNamespace(makefile=lambda *args: stream, sendall=output.write)
    server=SimpleNamespace(app=b"APP",server_port=49321)
    LocalApp(sock,("127.0.0.1",1),server)
    return output.getvalue().split(b"\r\n\r\n",1)


class LocalAppTests(TestCase):
    def test_app_only(self):
        headers,body=request()
        self.assertIn(b"200 OK",headers)
        self.assertEqual(body,b"APP")
        self.assertEqual(request("HEAD","/index.html")[1],b"")

    def test_controls(self):
        self.assertIn(b"404",request(path="/anything")[0])
        self.assertIn(b"400",request(host="invalid.example")[0])
        self.assertIn(b"501",request("POST")[0])


if __name__=="__main__":
    main()
