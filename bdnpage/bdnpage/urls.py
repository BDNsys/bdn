"""
URL configuration for bdnpage project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, re_path, include

admin.site.site_header = "BDN Admin Dashboard"
admin.site.site_title = "BDN Admin"
admin.site.index_title = "Welcome to BDN Admin"

from . import views
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(('api.urls', 'api'))),
    path('', views.spa, name="home"),
    # React router routes. Both slash variants resolve to the same app shell.
    path('about', views.spa, name="about"),
    path('about/', views.spa),
    re_path(r'^(?:projects|careers|customize|dashboard)(?:/.*)?$', views.spa, name="spa_routes"),
    path('contactUs/', include(('contactUs.urls', 'contactUs'))),
    path('testimonials/', include(('testimonial.urls', 'testimonial'))),
    path('package/', include(('package.urls', 'package'))),
    path('project/', include(('project.urls', 'project'))),
    path('personnel/', include(('personnel.urls', 'personnel'))),
    path('vacancies/', include(('vacancy.urls', 'vacancy'))),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
