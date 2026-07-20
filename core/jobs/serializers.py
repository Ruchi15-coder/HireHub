from rest_framework import serializers
from .models import JOB, Application, Notification
from .models import Company

class JOBSerializer(serializers.ModelSerializer):
    

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True
    )
    company_name = serializers.CharField(
    source="company.name",
    read_only=True
)

    logo = serializers.ImageField(
    source="company.logo",
    read_only=True
)

    created_by_username = serializers.CharField(
    source="company.owner.username",
    read_only=True
)

    class Meta:
        model = JOB
        fields = "__all__"
        read_only_fields = ["created_by"]
class ApplicationSerializer(serializers.ModelSerializer):

    applicant_name = serializers.CharField(
        source='applicant.username',
        read_only=True
    )
    job_title = serializers.CharField(
        source='job.title',
        read_only=True
    )
    resume = serializers.FileField(
    source="applicant.resume",
    read_only=True
)

    class Meta:
        model = Application
        fields = [
            'id',
            'applicant',
            'applicant_name',
            'job',
            'job_title',
            "status",
            'applied_at',
            "resume"
        ]
        read_only_fields = ['applicant']
class NotificationSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = Notification
        fields = '__all__'
        


class CompanySerializer(serializers.ModelSerializer):

    owner_name = serializers.CharField(
        source="owner.username",
        read_only=True
    )

    class Meta:

        model = Company

        fields = "__all__"

        read_only_fields = [
            "owner",
            "verified",
            "created_at"
        ]
from rest_framework import serializers
from .models import RecruiterActivity


class RecruiterActivitySerializer(serializers.ModelSerializer):

    class Meta:

        model = RecruiterActivity

        fields = "__all__"