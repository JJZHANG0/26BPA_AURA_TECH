#!/bin/zsh
# Open the prebuilt local showcase. All assets are served from this project.
cd "${0:A:h}" || exit 1
if [[ ! -f dist/index.html ]]; then
  print 'Build the website first with npm ci and npm run build.'
  exit 1
fi
exec python3 - <<'PY'
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import webbrowser

handler = partial(SimpleHTTPRequestHandler, directory="dist")
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"AURA is running at {url}\nPress Control-C to close the showroom.", flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
PY
