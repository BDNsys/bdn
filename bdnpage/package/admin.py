from django.contrib import admin

from .models import Category, Custom, Feature, Notification, Order, Package


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "description", "image")
    search_fields = ("name", "description")
    ordering = ("name",)


@admin.register(Feature)
class FeatureAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "description")
    list_filter = ("category",)
    search_fields = ("name", "description")
    ordering = ("category", "name")


@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = ("name", "most_pop", "added_date")
    list_filter = ("most_pop",)
    search_fields = ("name", "description")
    ordering = ("-added_date",)
    filter_horizontal = ()


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "company", "phone", "email", "package", "custom", "added_date")
    list_filter = ("added_date",)
    search_fields = ("name", "company", "phone", "email")
    ordering = ("-added_date",)
    readonly_fields = ("added_date",)


@admin.register(Custom)
class CustomAdmin(admin.ModelAdmin):
    list_display = ("id", "feature_list")

    def feature_list(self, obj):
        return ", ".join(f.name for f in obj.feature.all())

    feature_list.short_description = "Features"


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("user", "order", "message", "created_at", "is_read")
    list_filter = ("is_read", "created_at")
    search_fields = ("message",)
    ordering = ("-created_at",)