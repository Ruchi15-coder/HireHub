
from django.core.mail import send_mail
from django.conf import settings as dj_settings
from .models import Notification
 
 
STATUS_MESSAGES = {
    "review": "Your application for {job_title} is now under review.",
    "shortlisted": "Good news — you've been shortlisted for {job_title}.",
    "accepted": "Congratulations! Your application for {job_title} has been accepted.",
    "rejected": "Your application for {job_title} was not selected this time.",
}
 
STATUS_EMAIL_SUBJECTS = {
    "review": "Your application is under review",
    "shortlisted": "You've been shortlisted!",
    "accepted": "You got the job!",
    "rejected": "Update on your application",
}
 
 
def notify_status_change(application):
    """Creates an in-app Notification and sends an email for a status change.
    Call this AFTER application.status has been updated and saved."""
 
    status = application.status
    job_title = application.job.title
    applicant = application.applicant
 
    message_template = STATUS_MESSAGES.get(status)
    if not message_template:
        return  # unknown status, nothing to notify about
 
    message = message_template.format(job_title=job_title)
 
    # In-app notification
    Notification.objects.create(
        user=applicant,
        message=message
    )
 
    # Email — reuses your already-working SMTP setup
    try:
        send_mail(
            subject=f"HireHub: {STATUS_EMAIL_SUBJECTS.get(status, 'Application update')}",
            message=message,
            from_email=dj_settings.DEFAULT_FROM_EMAIL,
            recipient_list=[applicant.email],
        )
    except Exception as e:
        # Don't let an email failure break the status update itself —
        # log it, but the in-app notification + status change still succeed.
        print(f"Notification email failed for {applicant.email}: {e}")
 