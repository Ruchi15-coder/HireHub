from django.db import models
from django.contrib.auth.models import AbstractUser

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
    def __str__(self):
        return self.username
# Create your models here.
