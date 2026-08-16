from rest_framework import serializers
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.password_validation import validate_password
from .models import User, EmailVerificationOTP, send_verification_email
import traceback
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model= User
        fields= ['id', 'username', 'email', 'role', 'resume',"profile_photo",

    "phone",

    "bio",

    "skills",

    "linkedin",

    "github"]
        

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
                'write_only': True
            }
        }
 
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
        try:
            send_verification_email(user)
        except Exception as e:
            print(f"Verification email failed for {user.email}: {e}")
            traceback.print_exc()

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

            "resume"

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