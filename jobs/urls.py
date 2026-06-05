from django.urls import path
from .views import JobCreateView, JobListView, JobDetailView
urlpatterns = [
    path('create/', JobCreateView.as_view()),
    path('all/', JobListView.as_view()),
    path('<int:pk>/', JobDetailView.as_view()),
]