import os

from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import ensure_csrf_cookie


@ensure_csrf_cookie
def spa(request):
    """Serve the React build for the public routes.

    Django still owns the API and the admin site; every public page is handled
    by the React router. Run ``npm run build`` in frontend/ to refresh the build.
    """
    index_path = os.path.join(settings.REACT_BUILD_DIR, "index.html")
    if not os.path.exists(index_path):
        return HttpResponse(
            "<h1>Frontend build not found</h1>"
            "<p>Run <code>npm install &amp;&amp; npm run build</code> inside the "
            "<code>frontend</code> folder, or start the Vite dev server with "
            "<code>npm run dev</code>.</p>",
            content_type="text/html",
            status=503,
        )
    with open(index_path, encoding="utf-8") as build:
        return HttpResponse(build.read(), content_type="text/html")
