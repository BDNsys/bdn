from django.contrib import admin

from .models import Testimonials


@admin.register(Testimonials)
class TestimonialsAdmin(admin.ModelAdmin):
    list_display = ("person", "position", "added_date")
    search_fields = ("person", "position", "testimonial")
    ordering = ("-added_date",)