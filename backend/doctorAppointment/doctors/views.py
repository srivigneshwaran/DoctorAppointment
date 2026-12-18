from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from datetime import datetime, timedelta, time
from .models import Specialization, DoctorProfile, Availability
from .serializers import SpecializationSerializer, DoctorProfileSerializer, AvailabilitySerializer
from accounts.permissions import IsDoctor, IsAdminUserRole
from appointments.models import Appointment

# Create your views here.
class SpecializationListCreateView(generics.ListCreateAPIView):
    queryset = Specialization.objects.all().order_by('name')
    serializer_class = SpecializationSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUserRole()]

class DoctorListView(generics.ListAPIView):
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = DoctorProfile.objects.filter(is_approved=True).select_related('user', 'specialization').prefetch_related('availabilities')
        search = self.request.query_params.get('search', None)
        spec = self.request.query_params.get('specialization', None)

        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(user__username__icontains=search) |
                Q(qualification__icontains=search) |
                Q(clinic_address__icontains=search) |
                Q(specialization__name__icontains=search)
            )
        if spec:
            if spec.isdigit():
                queryset = queryset.filter(specialization_id=spec)
            else:
                queryset = queryset.filter(specialization__name__iexact=spec)

        return queryset.order_by('-experience_years')

class DoctorDetailView(generics.RetrieveAPIView):
    queryset = DoctorProfile.objects.all().select_related('user', 'specialization').prefetch_related('availabilities')
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.AllowAny]

class DoctorProfileManageView(APIView):
    permission_classes = [IsDoctor]

    def get(self, request):
        try:
            profile = request.user.doctor_profile
            serializer = DoctorProfileSerializer(profile)
            return Response(serializer.data)
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor profile not found"}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request):
        try:
            profile = request.user.doctor_profile
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor profile not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = DoctorProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            # Also update user fields if provided
            user = request.user
            if 'first_name' in request.data:
                user.first_name = request.data['first_name']
            if 'last_name' in request.data:
                user.last_name = request.data['last_name']
            if 'phone' in request.data:
                user.phone = request.data['phone']
            user.save()
            return Response(DoctorProfileSerializer(profile).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DoctorAvailabilityListCreateView(APIView):
    permission_classes = [IsDoctor]

    def get(self, request):
        try:
            doctor = request.user.doctor_profile
            availabilities = doctor.availabilities.filter(is_active=True)
            serializer = AvailabilitySerializer(availabilities, many=True)
            return Response(serializer.data)
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor profile not found"}, status=status.HTTP_404_NOT_FOUND)

    def post(self, request):
        try:
            doctor = request.user.doctor_profile
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor profile not found"}, status=status.HTTP_404_NOT_FOUND)

        data = request.data
        serializer = AvailabilitySerializer(data=data)
        if serializer.is_valid():
            # Check for overlapping availability on same day
            day_of_week = serializer.validated_data['day_of_week']
            start_time = serializer.validated_data['start_time']
            end_time = serializer.validated_data['end_time']

            if start_time >= end_time:
                return Response({"error": "End time must be after start time."}, status=status.HTTP_400_BAD_REQUEST)

            overlap = doctor.availabilities.filter(
                day_of_week=day_of_week,
                is_active=True,
                start_time__lt=end_time,
                end_time__gt=start_time
            ).exists()
            if overlap:
                return Response({"error": "This availability overlaps with an existing schedule for this day."}, status=status.HTTP_400_BAD_REQUEST)

            availability = serializer.save(doctor=doctor)
            return Response(AvailabilitySerializer(availability).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DoctorAvailabilityDetailView(APIView):
    permission_classes = [IsDoctor]

    def delete(self, request, pk):
        try:
            doctor = request.user.doctor_profile
            availability = doctor.availabilities.get(pk=pk)
            availability.delete()
            return Response({"message": "Schedule deleted successfully."}, status=status.HTTP_200_OK)
        except Availability.DoesNotExist:
            return Response({"error": "Availability not found."}, status=status.HTTP_404_NOT_FOUND)

class DoctorAvailableSlotsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, doctor_id):
        date_str = request.query_params.get('date', None)
        if not date_str:
            return Response({"error": "date query parameter is required (YYYY-MM-DD)"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({"error": "Invalid date format. Use YYYY-MM-DD"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            doctor = DoctorProfile.objects.get(id=doctor_id, is_approved=True)
        except DoctorProfile.DoesNotExist:
            return Response({"error": "Doctor not found or not approved."}, status=status.HTTP_404_NOT_FOUND)

        # Day of week: 0=Monday ... 6=Sunday
        day_of_week = target_date.weekday()

        availabilities = doctor.availabilities.filter(day_of_week=day_of_week, is_active=True)
        if not availabilities.exists():
            return Response({
                "date": date_str,
                "doctor_id": doctor.id,
                "slots": [],
                "message": f"Doctor has no availability scheduled on {target_date.strftime('%A')}."
            })

        # Fetch existing active bookings for this doctor on target_date
        existing_appointments = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=target_date,
            status__in=['PENDING', 'CONFIRMED']
        ).values_list('appointment_time', flat=True)
        booked_times = {t.strftime('%H:%M') for t in existing_appointments}

        slots = []
        now = datetime.now()

        for schedule in availabilities:
            duration = schedule.slot_duration_minutes
            curr_datetime = datetime.combine(target_date, schedule.start_time)
            end_datetime = datetime.combine(target_date, schedule.end_time)

            while curr_datetime + timedelta(minutes=duration) <= end_datetime:
                slot_start = curr_datetime.time()
                slot_end = (curr_datetime + timedelta(minutes=duration)).time()
                slot_time_str = slot_start.strftime('%H:%M')

                # Check if in past if target_date is today
                is_past = False
                if target_date == now.date() and curr_datetime <= now:
                    is_past = True

                is_booked = slot_time_str in booked_times
                slots.append({
                    "start_time": slot_time_str,
                    "end_time": slot_end.strftime('%H:%M'),
                    "is_available": not is_booked and not is_past,
                    "reason_unavailable": "Booked" if is_booked else ("Past time" if is_past else None)
                })
                curr_datetime += timedelta(minutes=duration)

        return Response({
            "date": date_str,
            "doctor_id": doctor.id,
            "day": target_date.strftime('%A'),
            "slots": slots
        })
