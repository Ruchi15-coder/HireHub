from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import User
from .serializers import UserSerializer
from rest_framework.permissions import IsAuthenticated

class RegisterUser(APIView):
    def post(self, request):
        serializer= UserSerializer(data= request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "User registered successfully",
                    "data": serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class UserListView(APIView):
    def get(self, request):
        users= User.objects.all()
        serializer= UserSerializer(users, many= True)
        return Response(serializer.data)
class ProfileView(APIView):
    permission_classes= [IsAuthenticated]
    def get(self, request):
        serializer= UserSerializer(request.user)
        return Response(serializer.data)
# Create your views here.
