from collections import OrderedDict

from rest_framework import serializers

from contactUs.models import Comment, Subscriber
from package.models import Category, Feature, Package
from personnel.models import Personnel
from project.models import Project
from social.models import SocialLink
from testimonial.models import Testimonials
from vacancy.models import Vacancy


class ImageURLMixin:
    """Return absolute media URLs so the React app can load them from any origin."""

    def image_url(self, obj):
        if not getattr(obj, "image", None):
            return None
        request = self.context.get("request")
        try:
            url = obj.image.url
        except ValueError:
            return None
        return request.build_absolute_uri(url) if request else url


class CategorySerializer(ImageURLMixin, serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "description", "image"]

    def get_image(self, obj):
        return self.image_url(obj)


class FeatureSerializer(serializers.ModelSerializer):
    category = serializers.SerializerMethodField()

    class Meta:
        model = Feature
        fields = ["id", "name", "description", "price", "category"]

    def get_category(self, obj):
        return obj.category.name if obj.category else None


class PackageSerializer(ImageURLMixin, serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    feature_groups = serializers.SerializerMethodField()
    feature_count = serializers.SerializerMethodField()

    class Meta:
        model = Package
        fields = [
            "id",
            "name",
            "description",
            "image",
            "most_pop",
            "feature_groups",
            "feature_count",
        ]

    def get_image(self, obj):
        return self.image_url(obj)

    def get_feature_groups(self, obj):
        groups = OrderedDict()
        for feature in obj.features.all():
            key = feature.category.name if feature.category else "Other"
            groups.setdefault(key, []).append(FeatureSerializer(feature).data)
        return [
            {"category": category, "features": features}
            for category, features in groups.items()
        ]

    def get_feature_count(self, obj):
        return obj.features.count()


class ProjectSerializer(ImageURLMixin, serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    category = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id",
            "title",
            "description",
            "link",
            "image",
            "category",
            "date",
            "is_logo",
            "added_date",
        ]

    def get_image(self, obj):
        return self.image_url(obj)

    def get_category(self, obj):
        return obj.category.name if obj.category else None


class PersonnelSerializer(ImageURLMixin, serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Personnel
        fields = [
            "id",
            "name",
            "position",
            "location",
            "image",
            "facebook",
            "instagram",
            "linkedin",
        ]

    def get_image(self, obj):
        return self.image_url(obj)


class TestimonialSerializer(ImageURLMixin, serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = Testimonials
        fields = ["id", "person", "position", "testimonial", "image"]

    def get_image(self, obj):
        return self.image_url(obj)


class VacancySerializer(serializers.ModelSerializer):
    class Meta:
        model = Vacancy
        fields = [
            "id",
            "title",
            "description",
            "location",
            "company",
            "salary",
            "job_type",
            "added_date",
            "application_deadline",
        ]


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["id", "platform", "label", "url"]


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ["name", "email", "phone", "comment"]

    def validate_phone(self, value):
        digits = value.replace("+", "")
        if not digits.isdigit() or not 10 <= len(digits) <= 15:
            raise serializers.ValidationError(
                "Phone number must be between 10 and 15 digits and can include an optional leading '+'."
            )
        return value


class SubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscriber
        fields = ["email"]

    def validate_email(self, value):
        if Subscriber.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already subscribed.")
        return value


class OrderSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    company = serializers.CharField(max_length=200, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20)
    email = serializers.EmailField(max_length=200)
    package_id = serializers.IntegerField()

    def validate_phone(self, value):
        digits = value.replace("+", "")
        if not digits.isdigit() or not 10 <= len(digits) <= 15:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value


class CustomOrderSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    company = serializers.CharField(max_length=200, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20)
    email = serializers.EmailField(max_length=200)
    feature_ids = serializers.ListField(
        child=serializers.IntegerField(), allow_empty=False
    )

    def validate_phone(self, value):
        digits = value.replace("+", "")
        if not digits.isdigit() or not 10 <= len(digits) <= 15:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value

    def validate_feature_ids(self, value):
        existing = set(
            Feature.objects.filter(id__in=value).values_list("id", flat=True)
        )
        missing = [feature_id for feature_id in value if feature_id not in existing]
        if missing:
            raise serializers.ValidationError("Some selected features no longer exist.")
        return list(dict.fromkeys(value))
