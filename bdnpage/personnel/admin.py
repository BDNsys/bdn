from django.contrib import admin

from .models import Personnel


@admin.register(Personnel)
class PersonnelAdmin(admin.ModelAdmin):
    list_display = ("name", "position", "location", "image")
    search_fields = ("name", "position", "location")
    ordering = ("name",)