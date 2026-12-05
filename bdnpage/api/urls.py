from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views
from . import admin_views

app_name = "api"

router = DefaultRouter()
router.register("admin/categories", admin_views.AdminCategoryViewSet, basename="admin-categories")
router.register("admin/features", admin_views.AdminFeatureViewSet, basename="admin-features")
router.register("admin/packages", admin_views.AdminPackageViewSet, basename="admin-packages")
router.register("admin/projects", admin_views.AdminProjectViewSet, basename="admin-projects")
router.register("admin/personnel", admin_views.AdminPersonnelViewSet, basename="admin-personnel")
router.register("admin/testimonials", admin_views.AdminTestimonialViewSet, basename="admin-testimonials")
router.register("admin/vacancies", admin_views.AdminVacancyViewSet, basename="admin-vacancies")
router.register("admin/comments", admin_views.AdminCommentViewSet, basename="admin-comments")
router.register("admin/subscribers", admin_views.AdminSubscriberViewSet, basename="admin-subscribers")
router.register("admin/orders", admin_views.AdminOrderViewSet, basename="admin-orders")
router.register("admin/notifications", admin_views.AdminNotificationViewSet, basename="admin-notifications")
router.register("admin/social-links", admin_views.AdminSocialLinkViewSet, basename="admin-social-links")

urlpatterns = [
    path("auth/login/", admin_views.LoginView.as_view(), name="admin-login"),
    path("auth/logout/", admin_views.LogoutView.as_view(), name="admin-logout"),
    path("auth/me/", admin_views.MeView.as_view(), name="admin-me"),
    path("admin/stats/", admin_views.StatsView.as_view(), name="admin-stats"),
    path("admin/activity/", admin_views.ActivityView.as_view(), name="admin-activity"),
    path("admin/chart-data/", admin_views.ChartDataView.as_view(), name="admin-chart-data"),
    path("admin/social-stats/", admin_views.SocialStatsView.as_view(), name="admin-social-stats"),
    path("", include(router.urls)),
    path("home/", views.HomeFeedView.as_view(), name="home_feed"),
    path("packages/", views.PackageListView.as_view(), name="packages"),
    path("projects/", views.ProjectListView.as_view(), name="projects"),
    path("features/", views.FeatureListView.as_view(), name="features"),
    path("social-links/", views.SocialLinkListView.as_view(), name="social_links"),
    path("social-links/<int:pk>/click/", views.SocialClickCreateView.as_view(), name="social_click"),
    path("search/", views.SearchView.as_view(), name="search"),
    path("vacancies/", views.VacancyListView.as_view(), name="vacancies"),
    path("vacancies/<int:pk>/", views.VacancyDetailView.as_view(), name="vacancy_detail"),
    path("contact/", views.ContactCreateView.as_view(), name="contact"),
    path("subscribe/", views.SubscribeCreateView.as_view(), name="subscribe"),
    path("orders/", views.OrderCreateView.as_view(), name="orders"),
    path("custom-orders/", views.CustomOrderCreateView.as_view(), name="custom_orders"),
]
