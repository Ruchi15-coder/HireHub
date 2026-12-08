from django.shortcuts import render
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.core.mail import send_mail
from django.conf import settings as dj_settings
from .models import User, PasswordResetOTP
from .serializers import UserSerializer, RegisterSerializer, MyTokenObtainPairSerializer, ChangePasswordSerializer, RequestOTPSerializer, PublicUserSerializer, VerifyOTPSerializer
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from .models import User, EmailVerificationOTP, send_verification_email
from .serializers import VerifyEmailSerializer, ResendVerificationSerializer
from .pagination import UserListPagination
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
import logging
from smtplib import SMTPException
from django.conf import settings as dj_settings

logger = logging.getLogger(__name__)


def end_sessions(user, keep_refresh_token=None):
    """Blacklist all of the user's refresh tokens, except keep_refresh_token."""
    keep_jti = None
    if keep_refresh_token:
        try:
            keep_jti = RefreshToken(keep_refresh_token)["jti"]
        except TokenError:
            pass
    for token in OutstandingToken.objects.filter(user=user).exclude(jti=keep_jti):
        BlacklistedToken.objects.get_or_create(token=token)
class RegisterUser(APIView):
    def post(self, request):
        serializer= RegisterSerializer(data= request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "User registered successfully",
                    "data": serializer.data,
                    # False when the account was created but the OTP email failed
                    "email_sent": serializer.email_sent,
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class UserListView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        users = User.objects.all().order_by("id")
        paginator = UserListPagination()
        page = paginator.paginate_queryset(users, request)
        serializer = UserSerializer(page, many=True)
        return paginator.get_paginated_response(serializer.data)
class ProfileView(APIView):
    permission_classes= [IsAuthenticated]
    def get(self, request):
        serializer= UserSerializer(request.user)
        return Response(serializer.data)
# Create your views here.
class LoginView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        # Let the parent do the real work: verify credentials, build tokens.
        response = super().post(request, *args, **kwargs)

        # response.data currently holds {"access": ..., "refresh": ..., "username", "role"}
        refresh_token = response.data.get("refresh")

        if refresh_token:
            # Move the refresh token OUT of the JSON body and INTO an httpOnly cookie.
            response.set_cookie(
                key="refresh_token",
                value=refresh_token,
                httponly=True,      # JavaScript cannot read it -> safe from XSS
                secure=not dj_settings.DEBUG,  # https-only in production; local dev is plain http      # local dev is http; set True in production (HTTPS)
                samesite="Lax",     # browser only attaches it on same-site requests -> CSRF defense
                max_age=7 * 24 * 60 * 60,  # 7 days, matching the refresh token lifetime
                path="/",
            )
            # Remove the refresh token from the response body so it never touches localStorage.
            del response.data["refresh"]

        return response
class CookieTokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # Read the refresh token from the httpOnly cookie (not the body).
        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response(
                {"detail": "No refresh token."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Validate it and issue a new access token.
        serializer = TokenRefreshSerializer(data={"refresh": refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except (TokenError, User.DoesNotExist):
            # TokenError: expired, fake or blacklisted token
            # User.DoesNotExist: the token's user was deleted
            response = Response(
                {"detail": "Invalid or expired refresh token."},
                status=status.HTTP_401_UNAUTHORIZED
            )
            # Tell the browser to drop the dead cookie
            response.delete_cookie("refresh_token", path="/")
            return response

        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if refresh_token:
            try:
                # Revoke it on the server, so a copied cookie stops working too
                RefreshToken(refresh_token).blacklist()
            except TokenError:
                pass  # already expired or blacklisted: nothing to revoke
        response = Response({"detail": "Logged out."}, status=status.HTTP_200_OK)
        response.delete_cookie("refresh_token", path="/")
        return response

class UploadResumeView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request):

        user = request.user

        if "resume" not in request.FILES:

            return Response(

                {

                    "error": "No resume uploaded."

                },

                status=status.HTTP_400_BAD_REQUEST

            )

       
                # Go through the serializer, so the same PDF checks run here too
        serializer = UserSerializer(
            user,
            data={"resume": request.FILES["resume"]},
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

        
    
class UpdateProfileView(APIView):

    permission_classes = [IsAuthenticated]

    parser_classes = [MultiPartParser, FormParser]

    def patch(self, request):

        user = request.user

        serializer = UserSerializer(
            user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    def get(self, request):

        serializer = UserSerializer(request.user)

        return Response(serializer.data)
class UserPublicProfileView(APIView):

    permission_classes = [AllowAny]

    def get(self, request, id):

        try:

            user = User.objects.get(id=id)

        except User.DoesNotExist:

            return Response(
                {"error": "User not found"},
                status=404
            )

        serializer = PublicUserSerializer(user)

        return Response(serializer.data)

class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]
 
    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )
 
        serializer.is_valid(raise_exception=True)
 
        user = request.user
        user.set_password(serializer.validated_data["new_password"])
        user.save()
                # Log out every other device, but keep this browser's session
        end_sessions(user, keep_refresh_token=request.COOKIES.get("refresh_token"))
 
        return Response(
            {"detail": "Password updated successfully."},
            status=status.HTTP_200_OK
        )
 
 
GENERIC_OTP_RESPONSE = {
    "detail": "If this email is registered, an OTP has been sent to it."
}
 
 
class RequestPasswordResetOTPView(APIView):
    permission_classes = [AllowAny]
 
    def post(self, request):
        serializer = RequestOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
 
        email = serializer.validated_data["email"]
        user = User.objects.filter(email__iexact=email).first()
 
        # Always respond the same way whether or not the account exists,
        # so this endpoint can't be used to check which emails are registered.
        if user:
            _, code = PasswordResetOTP.create_for_user(user)
 
            try:
                send_mail(
                    subject="Your HireHub password reset OTP",
                    message=(
                        f"Your OTP is {code}. It expires in 10 minutes.\n\n"
                        f"If you didn't request this, you can safely ignore this email."
                    ),
                    from_email=dj_settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                )
            except (SMTPException, OSError):
                # Log it for us, but keep the reply the same as always:
                # an error here would reveal that this email has an account
                logger.exception("Password reset email failed for user %s", user.pk)
 
        return Response(GENERIC_OTP_RESPONSE, status=status.HTTP_200_OK)
 
 
class VerifyOTPAndResetPasswordView(APIView):
    permission_classes = [AllowAny]
 
    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
 
        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]
        new_password = serializer.validated_data["new_password"]
 
        user = User.objects.filter(email__iexact=email).first()
 
        # Generic-but-honest error here: unlike the request-OTP step, the
        # user has now supposedly received a real code, so confirming
        # "wrong or expired OTP" doesn't leak anything new.
        invalid_response = Response(
            {"detail": "Invalid or expired OTP."},
            status=status.HTTP_400_BAD_REQUEST
        )
 
        if not user:
            return invalid_response
 
        latest_otp = user.password_reset_otps.filter(is_used=False).order_by("-created_at").first()
 
        if not latest_otp:
            return invalid_response

        if not latest_otp.check_code(otp):
            # Count the wrong guess; after 5 the OTP is burned
            latest_otp.register_failed_attempt()
            if latest_otp.is_locked():
                return Response(
                    {"detail": "Too many incorrect attempts. Please request a new OTP."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
            return invalid_response
 
        latest_otp.is_used = True
        latest_otp.save()
 
        user.set_password(new_password)
      
        user.save()
                # The old password may be known to someone else: log out every device
        end_sessions(user)
 
        return Response(
            {"detail": "Password reset successfully."},
            status=status.HTTP_200_OK
        )
 

 
class VerifyEmailView(APIView):
    permission_classes = [AllowAny]
 
    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
 
        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]
 
        user = User.objects.filter(email__iexact=email).first()
 
        invalid_response = Response(
            {"detail": "Invalid or expired OTP."},
            status=status.HTTP_400_BAD_REQUEST
        )
 
        if not user:
            return invalid_response
 
        if user.is_email_verified:
            return Response(
                {"detail": "Email already verified."},
                status=status.HTTP_200_OK
            )
 
        # Newest OTP overall (including used/locked ones) so that a locked
        # OTP still produces a clear "too many attempts" response rather than
        # a generic invalid one.
        latest_otp = user.email_verification_otps.order_by("-created_at").first()
 
        if not latest_otp:
            return invalid_response

        # If the OTP is locked (too many wrong guesses) or already consumed,
        # refuse without revealing whether the submitted code was right.
        if latest_otp.is_locked():
            return Response(
                {"detail": "Too many incorrect attempts. Please request a new code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS
            )

        if not latest_otp.check_code(otp):
            # Wrong (or expired) code: count the attempt. Once the cap is hit,
            # register_failed_attempt() burns the OTP so it can't be reused.
            latest_otp.register_failed_attempt()
            if latest_otp.is_locked():
                return Response(
                    {"detail": "Too many incorrect attempts. Please request a new code."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
            return invalid_response
 
        latest_otp.is_used = True
        latest_otp.save(update_fields=["is_used"])
 
        user.is_email_verified = True
        user.save(update_fields=["is_email_verified"])
 
        return Response(
            {"detail": "Email verified successfully."},
            status=status.HTTP_200_OK
        )
 
 
class ResendVerificationOTPView(APIView):
    permission_classes = [AllowAny]
 
    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
 
        email = serializer.validated_data["email"]
        user = User.objects.filter(email__iexact=email).first()
 
        if not user:
            return Response(
                {"detail": "No account found with this email."},
                status=status.HTTP_404_NOT_FOUND
            )
 
        if user.is_email_verified:
            return Response(
                {"detail": "Email already verified."},
                status=status.HTTP_200_OK
            )

        # Cooldown: refuse if the most recent OTP was issued too recently.
        # Prevents email-bombing a victim and SMTP-quota abuse.
        last_otp = user.email_verification_otps.order_by("-created_at").first()
        if last_otp:
            elapsed = (timezone.now() - last_otp.created_at).total_seconds()
            cooldown = EmailVerificationOTP.RESEND_COOLDOWN_SECONDS
            if elapsed < cooldown:
                wait = int(cooldown - elapsed)
                return Response(
                    {"detail": f"Please wait {wait} seconds before requesting another code."},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )
 
        try:
            send_verification_email(user)
        except (SMTPException, OSError):
            logger.exception("Verification email failed for user %s", user.pk)
            return Response(
                {"detail": "We couldn't send the email right now. Please try again in a minute."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
 
        return Response(
            {"detail": "Verification code resent."},
            status=status.HTTP_200_OK
        )