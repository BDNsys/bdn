from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from contactUs.models import Comment, Subscriber
from package.models import Category, Custom, Feature, Notification, Order, Package
from personnel.models import Personnel
from project.models import Project
from testimonial.models import Testimonials
from vacancy.models import Vacancy

from .admin_serializers import (
    AdminCategorySerializer,
    AdminFeatureSerializer,
    AdminPackageSerializer,
    AdminProjectSerializer,
    AdminPersonnelSerializer,
    AdminTestimonialSerializer,
    AdminVacancySerializer,
    AdminCommentSerializer,
    AdminSubscriberSerializer,
    AdminOrderSerializer,
    AdminNotificationSerializer,
)


class IsAdminUserPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(username=username, password=password)
        if not user or not user.is_staff:
            return Response(
                {"detail": "Invalid credentials or not an admin."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.username})


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"detail": "Logged out."})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({"username": request.user.username, "is_staff": request.user.is_staff})


class StatsView(APIView):
    permission_classes = [IsAdminUserPermission]

    def get(self, request):
        return Response(
            {
                "packages": Package.objects.count(),
                "projects": Project.objects.count(),
                "personnel": Personnel.objects.count(),
                "vacancies": Vacancy.objects.count(),
                "testimonials": Testimonials.objects.count(),
                "categories": Category.objects.count(),
                "features": Feature.objects.count(),
                "orders": Order.objects.count(),
                "comments": Comment.objects.count(),
                "subscribers": Subscriber.objects.count(),
            }
        )


# Generic admin viewsets (admin only)
class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = AdminCategorySerializer
    permission_classes = [IsAdminUserPermission]


class AdminFeatureViewSet(viewsets.ModelViewSet):
    queryset = Feature.objects.all()
    serializer_class = AdminFeatureSerializer
    permission_classes = [IsAdminUserPermission]


class AdminPackageViewSet(viewsets.ModelViewSet):
    queryset = Package.objects.all()
    serializer_class = AdminPackageSerializer
    permission_classes = [IsAdminUserPermission]


class AdminProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.all()
    serializer_class = AdminProjectSerializer
    permission_classes = [IsAdminUserPermission]


class AdminPersonnelViewSet(viewsets.ModelViewSet):
    queryset = Personnel.objects.all()
    serializer_class = AdminPersonnelSerializer
    permission_classes = [IsAdminUserPermission]


class AdminTestimonialViewSet(viewsets.ModelViewSet):
    queryset = Testimonials.objects.all()
    serializer_class = AdminTestimonialSerializer
    permission_classes = [IsAdminUserPermission]


class AdminVacancyViewSet(viewsets.ModelViewSet):
    queryset = Vacancy.objects.all()
    serializer_class = AdminVacancySerializer
    permission_classes = [IsAdminUserPermission]


class AdminCommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = AdminCommentSerializer
    permission_classes = [IsAdminUserPermission]
    http_method_names = ["get", "delete", "head", "options"]


class AdminSubscriberViewSet(viewsets.ModelViewSet):
    queryset = Subscriber.objects.all()
    serializer_class = AdminSubscriberSerializer
    permission_classes = [IsAdminUserPermission]
    http_method_names = ["get", "delete", "head", "options"]


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = AdminOrderSerializer
    permission_classes = [IsAdminUserPermission]
    http_method_names = ["get", "delete", "head", "options"]


class AdminNotificationViewSet(viewsets.ModelViewSet):
    queryset = Notification.objects.all()
    serializer_class = AdminNotificationSerializer
    permission_classes = [IsAdminUserPermission]
    http_method_names = ["get", "patch", "head", "options"]