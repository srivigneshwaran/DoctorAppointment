from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from doctors.models import DoctorProfile, Specialization
from patients.models import PatientProfile

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone']
        read_only_fields = ['id', 'role']

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'username'

    def validate(self, attrs):
        username_or_email = attrs.get('username')
        password = attrs.get('password')

        # Allow user to log in with either email or username
        user = None
        if '@' in username_or_email:
            try:
                user_obj = User.objects.get(email__iexact=username_or_email)
                attrs['username'] = user_obj.username
            except User.DoesNotExist:
                pass

        data = super().validate(attrs)
        
        # Add extra user info in the token response
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'role': self.user.role,
            'phone': self.user.phone,
        }
        if self.user.role == 'doctor' and hasattr(self.user, 'doctor_profile'):
            doc = self.user.doctor_profile
            data['user']['doctor_id'] = doc.id
            data['user']['specialization'] = doc.specialization.name if doc.specialization else None
            data['user']['qualification'] = doc.qualification
            data['user']['experience_years'] = doc.experience_years
            data['user']['consultation_fee'] = str(doc.consultation_fee)
            data['user']['is_approved'] = doc.is_approved
        elif self.user.role == 'patient' and hasattr(self.user, 'patient_profile'):
            patient = self.user.patient_profile
            data['user']['patient_id'] = patient.id
            data['user']['blood_group'] = patient.blood_group
            data['user']['address'] = patient.address
            data['user']['emergency_contact'] = patient.emergency_contact

        return data

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    specialization_id = serializers.IntegerField(required=False, write_only=True, allow_null=True)
    qualification = serializers.CharField(required=False, write_only=True, allow_blank=True)
    experience_years = serializers.IntegerField(required=False, write_only=True, default=1)
    consultation_fee = serializers.DecimalField(required=False, write_only=True, max_digits=10, decimal_places=2, default=50.00)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'confirm_password', 'role', 
            'first_name', 'last_name', 'phone', 'specialization_id', 
            'qualification', 'experience_years', 'consultation_fee'
        ]

    def to_internal_value(self, data):
        mutable = data.copy() if hasattr(data, 'copy') else dict(data)
        if mutable.get('specialization_id') == '':
            mutable['specialization_id'] = None
        if mutable.get('experience_years') == '':
            mutable.pop('experience_years', None)
        if mutable.get('consultation_fee') == '':
            mutable.pop('consultation_fee', None)
        return super().to_internal_value(mutable)

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if User.objects.filter(email__iexact=attrs.get('email')).exists():
            raise serializers.ValidationError({"email": "A user with this email already exists."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        specialization_id = validated_data.pop('specialization_id', None)
        qualification = validated_data.pop('qualification', '')
        experience_years = validated_data.pop('experience_years', 1)
        consultation_fee = validated_data.pop('consultation_fee', 50.00)
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        if user.role == 'doctor':
            specialization = None
            if specialization_id:
                try:
                    specialization = Specialization.objects.get(id=specialization_id)
                except Specialization.DoesNotExist:
                    pass
            DoctorProfile.objects.create(
                user=user,
                specialization=specialization,
                qualification=qualification or 'MBBS',
                experience_years=experience_years,
                consultation_fee=consultation_fee,
                is_approved=True
            )
        elif user.role == 'patient':
            PatientProfile.objects.create(user=user)

        return user
