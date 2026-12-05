from datetime import timedelta

from django.contrib.auth import authenticate
from django.db.models import Count
from django.db.models.functions import TruncDate, TruncMonth
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from contactUs.models import Comment, Subscriber
from package.models import Category, Custom, Feature, Notification, Order, Package
from personnel.models import Personnel
from project.models import Project
from social.models import PLATFORM_CHOICES, SocialClick, SocialLink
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
    AdminSocialLinkSerializer,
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
                "notifications_unread": Notification.objects.filter(is_read=False).count(),
                "social_clicks": SocialClick.objects.count(),
                "social_links": SocialLink.objects.filter(is_active=True).count(),
            }
        )


class ActivityView(APIView):
    permission_classes = [IsAdminUserPermission]

    def get(self, request):
        items = []
        for order in Order.objects.select_related("package").order_by("-added_date")[:5]:
            items.append(
                {
                    "type": "order",
                    "title": f"New order from {order.name}",
                    "subtitle": order.package.name if order.package else "Custom order",
                    "time": order.added_date.isoformat() if order.added_date else None,
                }
            )
        for project in Project.objects.order_by("-added_date")[:5]:
            items.append(
                {
                    "type": "project",
                    "title": f"Project added: {project.title}",
                    "subtitle": project.category.name if project.category else "Uncategorized",
                    "time": project.added_date.isoformat() if project.added_date else None,
                }
            )
        for comment in Comment.objects.order_by("-added_date")[:5]:
            items.append(
                {
                    "type": "comment",
                    "title": f"New comment from {comment.name}",
                    "subtitle": comment.email,
                    "time": comment.added_date.isoformat() if comment.added_date else None,
                }
            )
        for sub in Subscriber.objects.order_by("-added_date")[:5]:
            items.append(
                {
                    "type": "subscriber",
                    "title": f"New subscriber: {sub.email}",
                    "subtitle": "Newsletter",
                    "time": sub.added_date.isoformat() if sub.added_date else None,
                }
            )
        items.sort(key=lambda x: x["time"] or "", reverse=True)
        return Response(items[:12])


class ChartDataView(APIView):
    permission_classes = [IsAdminUserPermission]

    def get(self, request):
        # Monthly counts for the last 6 months
        months = []
        for model, key in [(Order, "orders"), (Project, "projects"), (Subscriber, "subscribers")]:
            qs = (
                model.objects.annotate(m=TruncMonth("added_date"))
                .values("m")
                .annotate(c=Count("id"))
                .order_by("m")
            )
            for row in qs:
                pass
        # Build a unified month list
        month_set = set()
        data_map = {}
        for model, key in [(Order, "orders"), (Project, "projects"), (Subscriber, "subscribers")]:
            qs = (
                model.objects.annotate(m=TruncMonth("added_date"))
                .values("m")
                .annotate(c=Count("id"))
                .order_by("m")
            )
            for row in qs:
                m = row["m"]
                if m is None:
                    continue
                label = m.strftime("%b %Y")
                month_set.add(label)
                data_map.setdefault(label, {"month": label, "orders": 0, "projects": 0, "subscribers": 0})
                data_map[label][key] = row["c"]
        monthly = sorted(data_map.values(), key=lambda x: x["month"])
        # Distribution of content types
        distribution = [
            {"name": "Packages", "value": Package.objects.count()},
            {"name": "Projects", "value": Project.objects.count()},
            {"name": "Team", "value": Personnel.objects.count()},
            {"name": "Vacancies", "value": Vacancy.objects.count()},
            {"name": "Testimonials", "value": Testimonials.objects.count()},
        ]
        return Response({"monthly": monthly, "distribution": distribution})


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
    http_method_names = ["get", "patch", "delete", "head", "options"]


class AdminSocialLinkViewSet(viewsets.ModelViewSet):
    queryset = SocialLink.objects.all()
    serializer_class = AdminSocialLinkSerializer
    permission_classes = [IsAdminUserPermission]


class SocialStatsView(APIView):
    permission_classes = [IsAdminUserPermission]

    def get(self, request):
        today = timezone.localdate()
        start = today - timedelta(days=13)
        clicks = SocialClick.objects.all()
        labels = dict(PLATFORM_CHOICES)

        by_platform = [
            {
                "platform": row["platform"],
                "label": labels.get(row["platform"], row["platform"]),
                "count": row["count"],
            }
            for row in clicks.values("platform")
            .annotate(count=Count("id"))
            .order_by("-count")
        ]

        rows = (
            clicks.filter(created_at__date__gte=start)
            .annotate(day=TruncDate("created_at"))
            .values("day", "platform")
            .annotate(count=Count("id"))
        )
        counts = {(row["day"], row["platform"]): row["count"] for row in rows}

        daily = []
        for offset in range(14):
            day = start + timedelta(days=offset)
            entry = {"date": day.strftime("%b %d"), "total": 0}
            for platform, _ in PLATFORM_CHOICES:
                value = counts.get((day, platform), 0)
                entry[platform] = value
                entry["total"] += value
            daily.append(entry)

        recent = [
            {
                "id": click.id,
                "platform": click.platform,
                "label": labels.get(click.platform, click.platform),
                "page": click.page,
                "created_at": click.created_at.isoformat(),
            }
            for click in clicks.order_by("-created_at")[:20]
        ]

        return Response(
            {
                "total_clicks": clicks.count(),
                "today": clicks.filter(created_at__date=today).count(),
                "last7": clicks.filter(
                    created_at__date__gte=today - timedelta(days=6)
                ).count(),
                "active_links": SocialLink.objects.filter(is_active=True).count(),
                "by_platform": by_platform,
                "daily": daily,
                "recent": recent,
                "platforms": [
                    {"value": value, "label": label} for value, label in PLATFORM_CHOICES
                ],
            }
        )