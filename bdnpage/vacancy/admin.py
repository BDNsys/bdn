from django.contrib import admin

from .models import Vacancy


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "location", "job_type", "salary", "application_deadline", "added_date")
    list_filter = ("job_type", "company", "location")
    search_fields = ("title", "description", "company", "location")
    ordering = ("-added_date",)