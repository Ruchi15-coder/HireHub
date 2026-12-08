from django.db import models
from django.contrib.auth.models import AbstractUser

import secrets
from django.db import models
from django.conf import settings
from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from datetime import timedelta

class User(AbstractUser):
    ROLE_CHOICES= (
        ('job_seeker', 'job seeker'),
        ('recruiter', 'Recruiter'),
    )
    email= models.EmailField(unique=True)
    role= models.CharField(
        max_length= 20,
        choices= ROLE_CHOICES
    )
    is_email_verified = models.BooleanField(default=False)
    resume = models.FileField(

    upload_to="resumes/",

    null=True,

    blank=True

)
    profile_photo = models.ImageField(
    upload_to="profile_photos/",
    null=True,
    blank=True
)

    phone = models.CharField(
    max_length=15,
    blank=True
)

    bio = models.TextField(
    blank=True
)

    skills = models.CharField(
    max_length=300,
    blank=True
)

    linkedin = models.URLField(
    blank=True
)

    github = models.URLField(
    blank=True
)
    def __str__(self):
        return self.username

# Create your models here.

class PasswordResetOTP(models.Model):
    # How many wrong guesses are allowed before this OTP is locked
    MAX_ATTEMPTS = 5

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="password_reset_otps"
    )
    otp_hash = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    # Number of wrong guesses against this OTP
    attempts = models.PositiveIntegerField(default=0)

    @staticmethod
    def generate_code():
        # secrets = unpredictable randomness, made for security codes
        return str(secrets.randbelow(900000) + 100000)  # 6-digit OTP

    @classmethod
    def create_for_user(cls, user, valid_minutes=10):
        # invalidate any earlier unused OTPs for this user first
        cls.objects.filter(user=user, is_used=False).update(is_used=True)
        code = cls.generate_code()
        instance = cls.objects.create(
            user=user,
            otp_hash=make_password(code),
            expires_at=timezone.now() + timedelta(minutes=valid_minutes)
        )
        return instance, code  # code returned once, in plaintext, to email it

    def is_locked(self):
        return self.attempts >= self.MAX_ATTEMPTS

    def register_failed_attempt(self):
        # Count a wrong guess; at the limit, burn the OTP for good
        self.attempts += 1
        if self.attempts >= self.MAX_ATTEMPTS:
            self.is_used = True
        self.save(update_fields=["attempts", "is_used"])

    def check_code(self, code):
        if self.is_used:
            return False
        if self.is_locked():
            return False
        if timezone.now() > self.expires_at:
            return False
        return check_password(code, self.otp_hash)  # 6-digit OTP
 
    # code returned once, in plaintext, to email it
 


class EmailVerificationOTP(models.Model):
    # How many wrong guesses are allowed before this OTP is locked.
    MAX_ATTEMPTS = 5
    # Minimum seconds between resend requests, enforced at the view layer.
    RESEND_COOLDOWN_SECONDS = 60

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="email_verification_otps"
    )
    otp_hash = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
    # Number of failed verification attempts against this OTP.
    attempts = models.PositiveIntegerField(default=0)
 
    @staticmethod
    def generate_code():
        return str(secrets.randbelow(900000) + 100000)
 
    @classmethod
    def create_for_user(cls, user, valid_minutes=10):
        cls.objects.filter(user=user, is_used=False).update(is_used=True)
 
        code = cls.generate_code()
 
        instance = cls.objects.create(
            user=user,
            otp_hash=make_password(code),
            expires_at=timezone.now() + timedelta(minutes=valid_minutes)
        )
 
        return instance, code

    def is_locked(self):
        # Too many wrong guesses -> this OTP can no longer be used.
        return self.attempts >= self.MAX_ATTEMPTS

    def register_failed_attempt(self):
        # Count a wrong guess and, once the cap is hit, burn the OTP so it
        # can't be used even if the correct code is later supplied.
        self.attempts += 1
        if self.attempts >= self.MAX_ATTEMPTS:
            self.is_used = True
        self.save(update_fields=["attempts", "is_used"])
 
    def check_code(self, code):
        if self.is_used:
            return False
        if self.is_locked():
            return False
        if timezone.now() > self.expires_at:
            return False
        return check_password(code, self.otp_hash)
 
 
def send_verification_email(user):
    from django.core.mail import send_mail
    from django.conf import settings as dj_settings
 
    _, code = EmailVerificationOTP.create_for_user(user)
 
    send_mail(
        subject="Verify your HireHub email",
        message=(
            f"Your verification code is {code}. It expires in 10 minutes.\n\n"
            f"If you didn't create a HireHub account, you can ignore this email."
        ),
        from_email=dj_settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
    )