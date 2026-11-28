from django.contrib import admin

from .models import Comment, Subscriber


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "added_date")
    search_fields = ("name", "email", "phone", "comment")
    ordering = ("-added_date",)


@admin.register(Subscriber)
class SubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "added_date")
    search_fields = ("email",)
    ordering = ("-added_date",)