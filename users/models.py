from django.db import models
from django.contrib.auth.models import AbstractUser

import random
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
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="password_reset_otps"
    )
    otp_hash = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
 
    @staticmethod
    def generate_code():
        return str(random.randint(100000, 999999))  # 6-digit OTP
 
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
 
    def check_code(self, code):
        if self.is_used:
            return False
        if timezone.now() > self.expires_at:
            return False
        return check_password(code, self.otp_hash)


class EmailVerificationOTP(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="email_verification_otps"
    )
    otp_hash = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)
 
    @staticmethod
    def generate_code():
        return str(random.randint(100000, 999999))
 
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
 
    def check_code(self, code):
        if self.is_used:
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
 
