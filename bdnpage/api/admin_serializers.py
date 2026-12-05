from rest_framework import serializers

from contactUs.models import Comment, Subscriber
from package.models import Category, Custom, Feature, Notification, Order, Package
from personnel.models import Personnel
from project.models import Project
from social.models import SocialLink
from testimonial.models import Testimonials
from vacancy.models import Vacancy


class AdminCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "description", "image"]


class AdminFeatureSerializer(serializers.ModelSerializer):
    category_name = serializers.SerializerMethodField()

    class Meta:
        model = Feature
        fields = ["id", "name", "description", "price", "category", "category_name"]

    def get_category_name(self, obj):
        return obj.category.name if obj.category else None


class AdminPackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Package
        fields = [
            "id", "name", "description", "image", "most_pop",
            "sort_order", "features", "added_date",
        ]


class AdminProjectSerializer(serializers.ModelSerializer):
    category_name = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id", "title", "description", "link", "image",
            "category", "category_name", "date", "is_logo", "added_date",
        ]

    def get_category_name(self, obj):
        return obj.category.name if obj.category else None


class AdminPersonnelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Personnel
        fields = [
            "id", "name", "position", "location", "image",
            "facebook", "instagram", "linkedin",
        ]


class AdminTestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonials
        fields = ["id", "person", "position", "testimonial", "image", "added_date"]


class AdminVacancySerializer(serializers.ModelSerializer):
    class Meta:
        model = Vacancy
        fields = [
            "id", "title", "description", "location", "company",
            "salary", "job_type", "application_deadline",
        ]


class AdminCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = "__all__"
        read_only_fields = ["added_date"]


class AdminSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscriber
        fields = "__all__"
        read_only_fields = ["added_date"]


class AdminOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = "__all__"
        read_only_fields = ["added_date"]


class AdminNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = "__all__"
        read_only_fields = ["created_at"]


class AdminSocialLinkSerializer(serializers.ModelSerializer):
    platform_label = serializers.SerializerMethodField()
    clicks = serializers.SerializerMethodField()
    last_clicked = serializers.SerializerMethodField()

    class Meta:
        model = SocialLink
        fields = [
            "id",
            "platform",
            "platform_label",
            "label",
            "url",
            "is_active",
            "sort_order",
            "clicks",
            "last_clicked",
            "created_at",
        ]
        read_only_fields = ["created_at"]

    def get_platform_label(self, obj):
        return obj.get_platform_display()

    def get_clicks(self, obj):
        return obj.clicks.count()

    def get_last_clicked(self, obj):
        return obj.clicks.order_by("-created_at").values_list("created_at", flat=True).first()