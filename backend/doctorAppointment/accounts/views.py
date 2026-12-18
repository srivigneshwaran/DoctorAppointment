from django.shortcuts import render
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, UserSerializer, CustomTokenObtainPairSerializer
from django.contrib.auth import get_user_model

# Create your views here.
User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            user_data = UserSerializer(user).data
            return Response({
                "message": "User registered successfully",
                "user": user_data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        data = UserSerializer(user).data
        if user.role == 'doctor' and hasattr(user, 'doctor_profile'):
            doc = user.doctor_profile
            data['doctor_profile'] = {
                'id': doc.id,
                'specialization': {
                    'id': doc.specialization.id,
                    'name': doc.specialization.name
                } if doc.specialization else None,
                'qualification': doc.qualification,
                'experience_years': doc.experience_years,
                'consultation_fee': str(doc.consultation_fee),
                'bio': doc.bio,
                'clinic_address': doc.clinic_address,
                'is_approved': doc.is_approved,
                'profile_picture': doc.profile_picture.url if doc.profile_picture else None,
            }
        elif user.role == 'patient' and hasattr(user, 'patient_profile'):
            pat = user.patient_profile
            data['patient_profile'] = {
                'id': pat.id,
                'date_of_birth': pat.date_of_birth,
                'gender': pat.gender,
                'blood_group': pat.blood_group,
                'address': pat.address,
                'emergency_contact': pat.emergency_contact,
                'medical_history': pat.medical_history,
            }
        return Response(data)

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"message": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception:
            return Response({"error": "Invalid token or already blacklisted"}, status=status.HTTP_400_BAD_REQUEST)

class AdminUsersListView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by('-date_joined')
        data = UserSerializer(users, many=True).data
        return Response(data)
