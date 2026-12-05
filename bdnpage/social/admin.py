from django.contrib import admin

from .models import SocialClick, SocialLink


@admin.register(SocialLink)
class SocialLinkAdmin(admin.ModelAdmin):
    list_display = ("platform", "label", "url", "is_active", "sort_order")
    list_editable = ("is_active", "sort_order")
    list_filter = ("is_active", "platform")


@admin.register(SocialClick)
class SocialClickAdmin(admin.ModelAdmin):
    list_display = ("platform", "link", "page", "created_at")
    list_filter = ("platform", "created_at")
    readonly_fields = ("link", "platform", "page", "referrer", "user_agent", "created_at")
