from django.urls import path
from .views import RegisterUser, UserListView, ProfileView, UploadResumeView, UpdateProfileView, UserPublicProfileView
from users.views import LoginView
from .views import ChangePasswordView
from .views import RequestPasswordResetOTPView, VerifyOTPAndResetPasswordView
from .views import VerifyEmailView, ResendVerificationOTPView
from rest_framework_simplejwt.views import TokenRefreshView
from .views import CookieTokenRefreshView, LogoutView
urlpatterns = [
    path('register/', RegisterUser.as_view()),
    path('users/', UserListView.as_view()),

    
    path('profile/', ProfileView.as_view()),
    path(
    "login/",
    LoginView.as_view(),
),
    path("token/refresh/", CookieTokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path(
    "upload-resume/",
    UploadResumeView.as_view()
), 
    path("pprofile/", UpdateProfileView.as_view(), name="profile"),
    path(
    "users/<int:id>/",
    UserPublicProfileView.as_view()
),
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    
    path("forgot-password/request-otp/", RequestPasswordResetOTPView.as_view(), name="request-otp"),
    path("forgot-password/verify-otp/", VerifyOTPAndResetPasswordView.as_view(), name="verify-otp"),
    path("verify-email/", VerifyEmailView.as_view(), name="verify-email"),
    path("verify-email/resend-otp/", ResendVerificationOTPView.as_view(), name="resend-verification-otp"),
]
