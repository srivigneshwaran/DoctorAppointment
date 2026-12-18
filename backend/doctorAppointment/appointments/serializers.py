from rest_framework import serializers
from datetime import datetime, timedelta
from .models import Appointment
from doctors.models import DoctorProfile
from doctors.serializers import DoctorProfileSerializer
from accounts.serializers import UserSerializer

class AppointmentSerializer(serializers.ModelSerializer):
    patient = UserSerializer(read_only=True)
    doctor = DoctorProfileSerializer(read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'patient', 'doctor', 'appointment_date',
            'appointment_time', 'end_time', 'status',
            'reason', 'doctor_notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'patient', 'end_time', 'created_at', 'updated_at']

class AppointmentCreateSerializer(serializers.ModelSerializer):
    doctor_id = serializers.PrimaryKeyRelatedField(
        queryset=DoctorProfile.objects.filter(is_approved=True),
        source='doctor',
        write_only=True
    )

    class Meta:
        model = Appointment
        fields = ['doctor_id', 'appointment_date', 'appointment_time', 'reason']

    def validate(self, attrs):
        doctor = attrs['doctor']
        appt_date = attrs['appointment_date']
        appt_time = attrs['appointment_time']

        now = datetime.now()
        appt_datetime = datetime.combine(appt_date, appt_time)

        if appt_datetime < now:
            raise serializers.ValidationError({"appointment_time": "Cannot book an appointment in the past."})

        # Check doctor's availability for that day
        day_of_week = appt_date.weekday()
        matching_availability = doctor.availabilities.filter(
            day_of_week=day_of_week,
            is_active=True,
            start_time__lte=appt_time,
            end_time__gt=appt_time
        ).first()

        if not matching_availability:
            raise serializers.ValidationError({
                "appointment_time": f"Doctor is not available at this time on {appt_date.strftime('%A')}."
            })

        # Check if slot is already booked
        overlap = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=appt_date,
            appointment_time=appt_time,
            status__in=['PENDING', 'CONFIRMED']
        ).exists()

        if overlap:
            raise serializers.ValidationError({
                "appointment_time": "This time slot is already booked. Please choose another slot."
            })

        # Calculate end_time based on doctor's slot_duration_minutes
        duration = matching_availability.slot_duration_minutes
        attrs['end_time'] = (appt_datetime + timedelta(minutes=duration)).time()

        return attrs

class AppointmentStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ['status', 'doctor_notes']
