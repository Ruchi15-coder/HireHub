from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import (Application, Notification)

@receiver(post_save, sender= Application)
def create_notification(
    sender,
    instance,
    created,
    **kwargs
):
    if created:
        Notification.objects.create(
            user=instance.job.company.owner,
            message=f"{instance.applicant.username} applied for {instance.job.title}"
        )
        