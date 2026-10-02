from django.db import models
from django.conf import settings

class Company(models.Model):
    SIZE_CHOICES = [

    ("1-10", "1-10 Employees"),

    ("11-50", "11-50 Employees"),

    ("51-200", "51-200 Employees"),

    ("201-1000", "201-1000 Employees"),

    ("1000+", "1000+ Employees")

]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="companies"
    )

    name = models.CharField(
        max_length=100
    )

    logo = models.ImageField(
        upload_to="company_logos/",
        blank=True,
        null=True
    )

    cover_image = models.ImageField(
        upload_to="company_covers/",
        blank=True,
        null=True
    )

    about = models.TextField(
        blank=True
    )

    website = models.URLField(
        blank=True
    )

    industry = models.CharField(
        max_length=100,
        blank=True
    )

    company_size = models.CharField(
        choices= SIZE_CHOICES
    )

    founded_year = models.PositiveIntegerField(
        blank=True,
        null=True
    )

    headquarters = models.CharField(
        max_length=150,
        blank=True
    )

    email = models.EmailField(
        blank=True
    )

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    linkedin = models.URLField(
        blank=True
    )

    verified = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.name
class JOB(models.Model):
    JOB_TYPES= (
        ('full_time', 'Full Time'),
        ('internship', 'Internship'),
        ('part_time', 'Part Time')
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="jobs"
    )
    title= models.CharField(max_length=150)
    
    description= models.TextField()
    location= models.CharField()

    job_type= models.CharField(
        max_length=20,
        choices=JOB_TYPES
    )
    salary= models.IntegerField()
    
   
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
class Application(models.Model):

    STATUS_CHOICES = [

        ("applied", "Applied"),

        ("review", "Under Review"),

        ("shortlisted", "Shortlisted"),

        

       ("accepted", "Accepted"),

        ("rejected", "Rejected"),

    ]

    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    job = models.ForeignKey(
        JOB,
        on_delete=models.CASCADE
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="applied"
    )

    applied_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return (
            f"{self.applicant.username} - "
            f"{self.job.title} ({self.status})"
        )
# Create your models here.
class Notification(models.Model):
    user = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE
)
    message= models.TextField()
    created_at = models.DateTimeField(
        auto_now_add=True)
    is_read = models.BooleanField(
        default=False
    )

    def __str__(self):
        return self.message
from django.db import models
from users.models import User


class RecruiterActivity(models.Model):

    ACTIVITY_CHOICES = [

        ("company_created", "Company Created"),
        ("company_updated", "Company Updated"),
        ("company_deleted", "Company Deleted"),

        ("job_created", "Job Created"),
        ("job_updated", "Job Updated"),
        ("job_deleted", "Job Deleted"),

        ("application_received", "Application Received"),
        ("application_accepted", "Application Accepted"),
        ("application_rejected", "Application Rejected"),

    ]

    recruiter = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="activities"
    )

    activity_type = models.CharField(
        max_length=50,
        choices=ACTIVITY_CHOICES
    )

    message = models.CharField(max_length=255)

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.message