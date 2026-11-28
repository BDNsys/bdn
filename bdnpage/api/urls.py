from django.urls import path

from . import views

app_name = "api"

urlpatterns = [
    path("home/", views.HomeFeedView.as_view(), name="home_feed"),
    path("packages/", views.PackageListView.as_view(), name="packages"),
    path("projects/", views.ProjectListView.as_view(), name="projects"),
    path("features/", views.FeatureListView.as_view(), name="features"),
    path("search/", views.SearchView.as_view(), name="search"),
    path("vacancies/", views.VacancyListView.as_view(), name="vacancies"),
    path("vacancies/<int:pk>/", views.VacancyDetailView.as_view(), name="vacancy_detail"),
    path("contact/", views.ContactCreateView.as_view(), name="contact"),
    path("subscribe/", views.SubscribeCreateView.as_view(), name="subscribe"),
    path("orders/", views.OrderCreateView.as_view(), name="orders"),
    path("custom-orders/", views.CustomOrderCreateView.as_view(), name="custom_orders"),
]
