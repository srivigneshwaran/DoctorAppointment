from rest_framework import serializers
from .models import Specialization, DoctorProfile, Availability
from accounts.serializers import UserSerializer

class SpecializationSerializer(serializers.ModelSerializer):
    doctor_count = serializers.SerializerMethodField()

    class Meta:
        model = Specialization
        fields = ['id', 'name', 'description', 'icon', 'doctor_count']

    def get_doctor_count(self, obj):
        return obj.doctors.filter(is_approved=True).count()

class AvailabilitySerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = Availability
        fields = ['id', 'doctor', 'day_of_week', 'day_name', 'start_time', 'end_time', 'slot_duration_minutes', 'is_active']
        read_only_fields = ['id', 'doctor']

class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    specialization = SpecializationSerializer(read_only=True)
    specialization_id = serializers.PrimaryKeyRelatedField(
        queryset=Specialization.objects.all(),
        source='specialization',
        write_only=True,
        required=False,
        allow_null=True
    )
    availabilities = AvailabilitySerializer(many=True, read_only=True)

    class Meta:
        model = DoctorProfile
        fields = [
            'id', 'user', 'specialization', 'specialization_id',
            'qualification', 'experience_years', 'consultation_fee',
            'bio', 'clinic_address', 'is_approved', 'profile_picture',
            'availabilities', 'created_at'
        ]
        read_only_fields = ['id', 'is_approved', 'created_at']
