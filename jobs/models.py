from django.db import models
from django.conf import settings

class JOB(models.Model):
    JOB_TYPES= (
        ('full_time', 'Full Time'),
        ('internship', 'Internship'),
        ('part_time', 'Part Time')
    )
    title= models.CharField(max_length=20)
    company_name= models.CharField(max_length=20)
    description= models.TextField()
    location= models.CharField()

    job_type= models.CharField(
        max_length=20,
        choices=JOB_TYPES
    )
    salary= models.IntegerField()
    created_by= models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
# Create your models here.
