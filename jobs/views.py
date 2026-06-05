from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import JOB
from .serializers import JOBSerializer
from django.shortcuts import get_object_or_404

class JobCreateView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        if request.user.role!= 'recruiter':
            return Response(
                {'error': 'only recruiters can post job'},
                status= status.HTTP_403_FORBIDDEN
            )
        serializer= JOBSerializer(data= request.data)
        if serializer.is_valid():
            serializer.save(created_by= request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
         )
class JobListView(APIView):
    def get(self, request):
        jobs= JOB.objects.all()
        serializer = JOBSerializer(jobs, many=True)

        return Response(serializer.data)

class JobDetailView(APIView):
    permission_classes= [IsAuthenticated]
    def put(self, request, pk):
        job= get_object_or_404(JOB, pk=pk)
        if job.created_by!= request.user:
            return Response( {"error": "You can only update your own jobs"},
            status=status.HTTP_403_FORBIDDEN)
        serializer = JOBSerializer(job, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
    def delete(self, request, pk):
        job= get_object_or_404(JOB, pk=pk)
        if job.created_by!= request.user:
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

# Create your views here.
