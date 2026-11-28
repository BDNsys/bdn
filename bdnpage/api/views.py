from django.contrib.auth.models import User
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from contactUs.models import Comment, Subscriber
from package.models import Category, Custom, Feature, Notification, Order, Package
from personnel.models import Personnel
from project.models import Project
from testimonial.models import Testimonials
from vacancy.models import Vacancy

from .serializers import (
    CategorySerializer,
    ContactSerializer,
    CustomOrderSerializer,
    OrderSerializer,
    PackageSerializer,
    PersonnelSerializer,
    ProjectSerializer,
    SubscriberSerializer,
    TestimonialSerializer,
    VacancySerializer,
)


class PublicAPIView(APIView):
    """Public endpoints never rely on a session, so no CSRF token is needed."""

    permission_classes = [AllowAny]
    authentication_classes = []


class HomeFeedView(PublicAPIView):
    """One payload for the landing page to avoid a waterfall of requests."""

    def get(self, request):
        context = {"request": request}
        packages = Package.objects.prefetch_related("features__category").all()
        categories = Category.objects.all()
        projects = Project.objects.select_related("category").all()
        return Response(
            {
                "categories": CategorySerializer(
                    categories, many=True, context=context
                ).data,
                "packages": PackageSerializer(
                    packages, many=True, context=context
                ).data,
                "projects": ProjectSerializer(
                    projects, many=True, context=context
                ).data,
                "personnel": PersonnelSerializer(
                    Personnel.objects.all(), many=True, context=context
                ).data,
                "testimonials": TestimonialSerializer(
                    Testimonials.objects.all(), many=True, context=context
                ).data,
            }
        )


class PackageListView(PublicAPIView):
    def get(self, request):
        packages = Package.objects.prefetch_related("features__category").all()
        return Response(
            PackageSerializer(
                packages, many=True, context={"request": request}
            ).data
        )


class ProjectListView(PublicAPIView):
    def get(self, request):
        projects = Project.objects.select_related("category").all()
        return Response(
            ProjectSerializer(
                projects, many=True, context={"request": request}
            ).data
        )


class VacancyListView(PublicAPIView):
    def get(self, request):
        return Response(
            VacancySerializer(Vacancy.objects.all(), many=True).data
        )


class VacancyDetailView(PublicAPIView):
    def get(self, request, pk):
        vacancy = get_object_or_404(Vacancy, pk=pk)
        return Response(VacancySerializer(vacancy).data)


class FeatureListView(PublicAPIView):
    def get(self, request):
        groups = {}
        for feature in Feature.objects.select_related("category").all():
            key = feature.category.name if feature.category else "Other"
            groups.setdefault(key, []).append(
                {
                    "id": feature.id,
                    "name": feature.name,
                    "description": feature.description,
                }
            )
        return Response(
            [{"category": name, "features": items} for name, items in groups.items()]
        )


class ContactCreateView(PublicAPIView):
    def post(self, request):
        serializer = ContactSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {"message": "Thanks for reaching out. We will get back to you shortly."},
            status=status.HTTP_201_CREATED,
        )


class SubscribeCreateView(PublicAPIView):
    def post(self, request):
        serializer = SubscriberSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        Subscriber.objects.create(**serializer.validated_data)
        return Response(
            {"message": "You are on the list. Welcome aboard!"},
            status=status.HTTP_201_CREATED,
        )


def _notify_superusers(order, message):
    for user in User.objects.filter(is_superuser=True):
        Notification.objects.create(user=user, order=order, message=message)


class OrderCreateView(PublicAPIView):
    def post(self, request):
        serializer = OrderSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        package = get_object_or_404(Package, pk=data["package_id"])
        with transaction.atomic():
            order = Order.objects.create(
                name=data["name"],
                company=data.get("company", ""),
                phone=data["phone"],
                email=data["email"],
                package=package,
            )
            _notify_superusers(
                order, f"New order from {data['name']} for package {package.name}"
            )
        return Response(
            {
                "message": f"Your {package.name} package request was received.",
                "order_id": order.id,
            },
            status=status.HTTP_201_CREATED,
        )


class CustomOrderCreateView(PublicAPIView):
    def post(self, request):
        serializer = CustomOrderSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        features = Feature.objects.filter(id__in=data["feature_ids"])
        with transaction.atomic():
            custom = Custom.objects.create()
            custom.feature.set(features)
            order = Order.objects.create(
                name=data["name"],
                company=data.get("company", ""),
                phone=data["phone"],
                email=data["email"],
                custom=custom,
            )
            names = ", ".join(feature.name for feature in features)
            _notify_superusers(
                order, f"New custom order from {data['name']} for features {names}"
            )
        return Response(
            {
                "message": "Your custom package request was received. We will contact you shortly.",
                "order_id": order.id,
            },
            status=status.HTTP_201_CREATED,
        )
