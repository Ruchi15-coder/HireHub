from django.urls import path
from .views import JobCreateView, JobListView, JobDetailView, ApplyJobView, JobApplicationView, MyJobsView, MyApplicationView, NotificationListView, ProfileView, UpdateApplicationStatus, RecruiterDashboard, CompanyDetail, CreateCompany, DeleteCompany, MyCompanies, UpdateCompany
from .views import *

from .views import NotificationListView, MarkNotificationReadView, MarkAllNotificationsReadView
urlpatterns = [
    path('create/', JobCreateView.as_view()),
    path('all/', JobListView.as_view()),
    path('<int:pk>/', JobDetailView.as_view()),
    path('<int:pk>/apply/', ApplyJobView.as_view()),
    path(
    '<int:pk>/applications/',
    JobApplicationView.as_view()

    ),
    path(
    'my-jobs/',
    MyJobsView.as_view()
    ),
    path(
    'my-applications/',
    MyApplicationView.as_view()
    ),
    path(
    'notifications/',
    NotificationListView.as_view()
    ),
    path('profile/', ProfileView.as_view()),
    path(
    "applications/<int:pk>/status/",
    UpdateApplicationStatus.as_view()
    ),
    path(
    "dashboard/",
    RecruiterDashboard.as_view()
),
    path(
    "companies/create/",
    CreateCompany.as_view()
),

    path(
    "companies/",
    MyCompanies.as_view()
),

    path(
    "companies/<int:pk>/",
    CompanyDetail.as_view()
),

    path(
    "companies/<int:pk>/update/",
    UpdateCompany.as_view()
),

    path(
    "companies/<int:pk>/delete/",
    DeleteCompany.as_view()
),
      
    path(
        "activity/",
        RecruiterActivityListView.as_view()
    ),

    path(
        "activity/<int:pk>/delete/",
        DeleteRecruiterActivityView.as_view()
    ),

    path(
        "activity/clear/",
        ClearRecruiterActivityView.as_view()
    ),
    path("notifications/", NotificationListView.as_view(), name="notifications-list"),
    path("notifications/<int:pk>/read/", MarkNotificationReadView.as_view(), name="notification-mark-read"),
    path("notifications/mark-all-read/", MarkAllNotificationsReadView.as_view(), name="notifications-mark-all-read"),

]
