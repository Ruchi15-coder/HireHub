from rest_framework import serializers
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.password_validation import validate_password
from .models import User, EmailVerificationOTP, send_verification_email
import logging
from smtplib import SMTPException

logger = logging.getLogger(__name__)
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model= User
        fields= ['id', 'username', 'email', 'role', 'resume',"profile_photo",

    "phone",

    "bio",

    "skills",

    "linkedin",

    "github"]
        read_only_fields = ["role", "email"]
    MAX_RESUME_SIZE = 5 * 1024 * 1024  # 5 MB

    def validate_resume(self, file):
        if not file:
            return file
        if not file.name.lower().endswith(".pdf"):
            raise serializers.ValidationError("Resume must be a PDF file.")
        if file.size > self.MAX_RESUME_SIZE:
            raise serializers.ValidationError("Resume must be 5 MB or smaller.")
        # ".pdf" is only part of the name; real PDF files start with "%PDF-"
        if file.read(5) != b"%PDF-":
            raise serializers.ValidationError("This file is not a real PDF.")
        file.seek(0)  # rewind, so the whole file gets saved
        return file
        

class RegisterSerializer(serializers.ModelSerializer):
 
    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'role',
        ]
 
        extra_kwargs = {
            'password': {
                'write_only': True,
                'validators': [validate_password],
            }
        }
    def validate_email(self, value):
        # Save emails in lowercase, so "Ruchi@x.com" and "ruchi@x.com"
        # can't become two different accounts
        value = value.lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value
 
    def create(self, validated_data):
 
        user = User(
            username=validated_data['username'],
            email=validated_data['email'],
            role=validated_data['role']
        )
 
        user.set_password(
            validated_data['password']
        )

        user.save()

        # Fire off the verification OTP right after account creation.
        # Wrapped in try/except so a failing email (bad SMTP creds, Gmail
        # blocking the server, etc.) doesn't crash the whole registration —
        # the user account should still get created even if the email fails.
                # Remember whether the email went out, so the view can tell the user
        self.email_sent = True
        try:
            send_verification_email(user)
        except (SMTPException, OSError):
            self.email_sent = False
            logger.exception("Verification email failed for user %s", user.pk)

        return user

class VerifyEmailSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(min_length=6, max_length=6)
 
 
class ResendVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField()
class MyTokenObtainPairSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        return super().get_token(user)

    def validate(self, attrs):

        # super().validate() authenticates the credentials and sets self.user.
        data = super().validate(attrs)

        # Block token issuance for accounts that haven't verified their email.
        # This is the single chokepoint every login passes through, so an
        # unverified user can never obtain access/refresh tokens.
        if not self.user.is_email_verified:
            raise serializers.ValidationError(
                {"detail": "Email not verified. Please verify your email before logging in."}
            )

        data["username"] = self.user.username
        data["role"] = self.user.role

        return data
class PublicUserSerializer(serializers.ModelSerializer):

    class Meta:

        model = User

        fields = [

            "id",

            "username",

            "profile_photo",

            "bio",

            "skills",

            "linkedin",

            "github",

            
        ]
class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]   # enforces Django's password strength rules
    )
 
    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

class RequestOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
 
 
class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(min_length=6, max_length=6)
    new_password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )