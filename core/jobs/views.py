from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import JOB, Application, Notification, Company, RecruiterActivity
from .serializers import JOBSerializer, ApplicationSerializer, NotificationSerializer, CompanySerializer, RecruiterActivitySerializer
from users.serializers import UserSerializer
from django.shortcuts import get_object_or_404
from rest_framework.filters import SearchFilter
from rest_framework.generics import ListAPIView, DestroyAPIView
from django_filters.rest_framework import DjangoFilterBackend
from .pagination import JobPagination
from .permissions import IsRecruiter, IsJobSeeker
from django.db.models import Count
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Application, Notification
from .serializers import ApplicationSerializer, NotificationSerializer
from .utils import notify_status_change
from rest_framework import generics
import django_filters
class JobCreateView(APIView):
    permission_classes = [IsRecruiter]
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
        print("USER =", request.user)
        print("AUTH =", request.auth)
        print("ROLE =", getattr(request.user, "role", None))
        
        serializer= JOBSerializer(data= request.data)
        company_id = request.data.get("company")
        company = get_object_or_404(
    Company,
    id=company_id,
    owner=request.user
)
        if serializer.is_valid():
            serializer.save(
    company=company
)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
         )
class JobFilter(django_filters.FilterSet):
    # Recruiters type locations freely ("mumbai", "Navi Mumbai"),
    # so match case-insensitively and partially
    location = django_filters.CharFilter(field_name="location", lookup_expr="icontains")

    class Meta:
        model = JOB
        fields = ["location", "job_type"]
class JobListView(ListAPIView):
    queryset= JOB.objects.all().order_by('-created_at')
    serializer_class= JOBSerializer
    pagination_class = JobPagination
    filter_backends= [
        SearchFilter,
        DjangoFilterBackend
    ]
    search_fields= [
        'title',
        'company__name',
        'description'
    ]
    filterset_class = JobFilter
class JobDetailView(APIView):
   
    
    def patch(self, request, pk):
        if not request.user.is_authenticated:
            return Response(
                {"error": "Login required"},
                status=status.HTTP_401_UNAUTHORIZED
            )
        job= get_object_or_404(JOB, pk=pk)
        if job.company.owner != request.user:
            return Response( {"error": "You can only update your own jobs"},
            status=status.HTTP_403_FORBIDDEN)
        serializer = JOBSerializer(job, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
    def delete(self, request, pk):
        if not request.user.is_authenticated:
            return Response(
                {"error": "Login required"},
                status=status.HTTP_401_UNAUTHORIZED
            )
        job= get_object_or_404(JOB, pk=pk)
        if job.company.owner != request.user:
            return Response(  {"error": "You can only delete your own jobs"},
            status=status.HTTP_403_FORBIDDEN)
        job.delete()
        return Response(
        {"message": "Job deleted successfully"},
        status=status.HTTP_204_NO_CONTENT
    )
    def get(self, request, pk):
        job= get_object_or_404(JOB, pk=pk)
        serializer= JOBSerializer(job)
        return Response(serializer.data)
class ApplyJobView(APIView):
    permission_classes = [IsJobSeeker]
    def post(self, request, pk):
        job= get_object_or_404(JOB, pk=pk)
        
        
        if Application.objects.filter(
            applicant= request.user,
            job= job
        ). exists():
            return Response( {"error": "You have already applied for this job"},
                status=status.HTTP_400_BAD_REQUEST
            )
        serializer= ApplicationSerializer(
            data= {'job': job.id}
        )

        if serializer.is_valid():
            serializer.save(
                applicant= request.user
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class JobApplicationView(APIView):
    permission_classes= [IsAuthenticated]
    def get(self, request, pk):
        job = get_object_or_404(JOB, pk=pk)

        if job.company.owner != request.user:
            return Response(
                {"error": "You are not allowed to view applications"},
                status=status.HTTP_403_FORBIDDEN
            )

        applications = Application.objects.filter(job=job)

        serializer = ApplicationSerializer(
            applications,
            many=True
        )

        return Response(serializer.data)      
# recruiter view his jobs
class MyJobsView(APIView):
    permission_classes= [IsRecruiter]
    def get(self, request):
        
        jobs= JOB.objects.filter(
            company__owner=request.user

        )
        serializer= JOBSerializer(
            jobs,
            many= True
        )
        return Response(serializer.data)
class MyApplicationView(APIView):
    permission_classes= [IsJobSeeker]
    def get(self, request):
        print("USER =", request.user)
        print("AUTH =", request.auth)
        print("ROLE =", getattr(request.user, "role", None))

        
        applications=  Application.objects.filter(
            applicant= request.user
        )
        serializer = ApplicationSerializer(
            applications,
            many=True
        )

        return Response(serializer.data)

class NotificationListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationSerializer
 
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
 
 
class MarkNotificationReadView(APIView):
    permission_classes = [IsAuthenticated]
 
    def patch(self, request, pk):
        notification = get_object_or_404(
            Notification,
            pk=pk,
            user=request.user  # can't mark someone else's notification read
        )
 
        notification.is_read = True
        notification.save()
 
        return Response(NotificationSerializer(notification).data)
 
 
class MarkAllNotificationsReadView(APIView):
    permission_classes = [IsAuthenticated]
 
    def post(self, request):
        Notification.objects.filter(
            user=request.user,
            is_read=False
        ).update(is_read=True)
 
        return Response({"detail": "All notifications marked as read."})
 
class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    def put(self, request):

        serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        ) 



class UpdateApplicationStatus(APIView):
 
    permission_classes = [IsAuthenticated]
 
    def patch(self, request, pk):
 
        application = get_object_or_404(
            Application,
            pk=pk
        )
 
        if application.job.company.owner != request.user:
 
            return Response(
                {
                    "error": "You are not allowed to update this application."
                },
                status=status.HTTP_403_FORBIDDEN
            )
 
        new_status = request.data.get("status")
 
        allowed = {
 
            "applied": [
                "review"
            ],
 
            "review": [
                "shortlisted",
                "rejected"
            ],
 
            "shortlisted": [
                "accepted",
                "rejected"
            ],
 
        }
 
        current = application.status
 
        if new_status not in allowed.get(current, []):
 
            return Response(
                {
                    "error": "Invalid status transition."
                },
                status=status.HTTP_400_BAD_REQUEST
            )
 
        application.status = new_status
        application.save()
 
        # Fire the notification (in-app + email) as a side effect
        # of a successful status change.
        notify_status_change(application)
 
        serializer = ApplicationSerializer(application)
 
        return Response(serializer.data)
 
class RecruiterDashboard(APIView):
    permission_classes= [IsAuthenticated]
    def get(self, request):
        jobs= JOB.objects.filter(
            company__owner=request.user
        )
        jobs_posted= jobs.count()
        applications = Application.objects.filter(
            job__company__owner=request.user
        )

        total_applications = applications.count()

        accepted = applications.filter(
            status="accepted"
        ).count()

        rejected = applications.filter(
            status="rejected"
        ).count()

        pending = applications.exclude(
            status__in=["accepted", "rejected"]
        ).count()
        companies = Company.objects.filter(
    owner=request.user
)

        company_serializer = CompanySerializer(
        companies,
        many=True
)

        

        recent_jobs = jobs.order_by("-created_at")[:5]

        recent_jobs_data = []

        for job in recent_jobs:

            recent_jobs_data.append({

                    "id": job.id,

                    "title": job.title,

                    "company": job.company.name,

                    "applications": Application.objects.filter(
                    job=job
                    ).count()

    })

        return Response({

    "jobs_posted": jobs_posted,

    "applications": total_applications,

    "accepted": accepted,

    "rejected": rejected,

    "pending": pending,

    "recent_jobs": recent_jobs_data,
    "companies": company_serializer.data
    

})
class CreateCompany(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        if request.user.role != "recruiter":

            return Response(
                {
                    "error": "Only recruiters can create companies."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CompanySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                owner=request.user
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class MyCompanies(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        companies = Company.objects.filter(
            owner=request.user
        )

        serializer = CompanySerializer(
            companies,
            many=True
        )

        return Response(serializer.data)
class CompanyDetail(APIView):

    def get(self, request, pk):

        company = get_object_or_404(
            Company,
            pk=pk
        )

        company_serializer = CompanySerializer(company)

        jobs = JOB.objects.filter(
            company=company
        )

        job_serializer = JOBSerializer(
            jobs,
            many=True
        )

        applications = Application.objects.filter(
            job__company=company
        )

        stats = {

            "total_jobs": jobs.count(),

            "applications": applications.count(),

            "accepted": applications.filter(
                status="accepted"
            ).count(),

            "rejected": applications.filter(
                status="rejected"
            ).count(),

           "pending": applications.exclude(
                status__in=["accepted", "rejected"]
            ).count()

        }

        return Response({

            "company": company_serializer.data,

            "jobs": job_serializer.data,

            "stats": stats

        })
class UpdateCompany(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        company = get_object_or_404(
            Company,
            pk=pk
        )

        if company.owner != request.user:

            return Response(
                {
                    "error": "Permission denied."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CompanySerializer(
            company,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(serializer.data)

        return Response(serializer.errors,  status=status.HTTP_400_BAD_REQUEST)
class DeleteCompany(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        company = get_object_or_404(
            Company,
            pk=pk
        )

        if company.owner != request.user:

            return Response(
                {
                    "error": "Permission denied."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        company.delete()

        return Response(
            {
                "message": "Company deleted successfully."
            }
        )
class RecruiterActivityListView(ListAPIView):

    serializer_class = RecruiterActivitySerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return RecruiterActivity.objects.filter(

            recruiter=self.request.user

        )
class DeleteRecruiterActivityView(DestroyAPIView):

    serializer_class = RecruiterActivitySerializer

    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return RecruiterActivity.objects.filter(

            recruiter=self.request.user

        )
class ClearRecruiterActivityView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request):

        RecruiterActivity.objects.filter(

            recruiter=request.user

        ).delete()

        return Response({

            "message": "Activity history cleared."

        })