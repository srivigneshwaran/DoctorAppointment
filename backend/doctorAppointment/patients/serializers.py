from rest_framework import serializers
from .models import PatientProfile
from accounts.serializers import UserSerializer

class PatientProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = PatientProfile
        fields = [
            'id', 'user', 'date_of_birth', 'gender',
            'blood_group', 'address', 'emergency_contact',
            'medical_history', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
