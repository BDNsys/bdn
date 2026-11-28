from django.contrib import admin

from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "date", "added_date", "link")
    list_filter = ("category", "added_date")
    search_fields = ("title", "description", "link")
    ordering = ("-added_date",)