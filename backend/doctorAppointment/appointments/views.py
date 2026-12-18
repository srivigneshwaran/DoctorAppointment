from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Appointment
from .serializers import (
    AppointmentSerializer,
    AppointmentCreateSerializer,
    AppointmentStatusUpdateSerializer
)
from accounts.permissions import IsPatient, IsDoctorOrAdmin

# Create your views here.
class AppointmentListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        queryset = Appointment.objects.select_related('patient', 'doctor__user', 'doctor__specialization')

        if user.role == 'patient':
            queryset = queryset.filter(patient=user)
        elif user.role == 'doctor' and hasattr(user, 'doctor_profile'):
            queryset = queryset.filter(doctor=user.doctor_profile)
        elif user.is_staff or user.role == 'admin':
            pass
        else:
            return Response([], status=status.HTTP_200_OK)

        status_filter = request.query_params.get('status')
        date_filter = request.query_params.get('date')

        if status_filter:
            queryset = queryset.filter(status=status_filter.upper())
        if date_filter:
            queryset = queryset.filter(appointment_date=date_filter)

        serializer = AppointmentSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role != 'patient' and not (request.user.is_staff or request.user.role == 'admin'):
            return Response({"error": "Only registered patients can book appointments."}, status=status.HTTP_403_FORBIDDEN)

        serializer = AppointmentCreateSerializer(data=request.data)
        if serializer.is_valid():
            appointment = serializer.save(patient=request.user)
            return Response(AppointmentSerializer(appointment).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AppointmentDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'patient':
            return Appointment.objects.filter(patient=user)
        elif user.role == 'doctor' and hasattr(user, 'doctor_profile'):
            return Appointment.objects.filter(doctor=user.doctor_profile)
        elif user.is_staff or user.role == 'admin':
            return Appointment.objects.all()
        return Appointment.objects.none()

class AppointmentStatusUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            appointment = Appointment.objects.get(pk=pk)
        except Appointment.DoesNotExist:
            return Response({"error": "Appointment not found"}, status=status.HTTP_404_NOT_FOUND)

        user = request.user
        new_status = request.data.get('status', '').upper()
        doctor_notes = request.data.get('doctor_notes', None)

        # Patient action: Can only CANCEL their own pending or confirmed appointment
        if user.role == 'patient':
            if appointment.patient != user:
                return Response({"error": "You do not have permission to modify this appointment."}, status=status.HTTP_403_FORBIDDEN)
            if new_status != 'CANCELLED':
                return Response({"error": "Patients can only cancel appointments."}, status=status.HTTP_400_BAD_REQUEST)
            if appointment.status in ['COMPLETED', 'CANCELLED', 'REJECTED']:
                return Response({"error": f"Cannot cancel an appointment that is already {appointment.status.lower()}."}, status=status.HTTP_400_BAD_REQUEST)
            appointment.status = 'CANCELLED'
            appointment.save()
            return Response(AppointmentSerializer(appointment).data)

        # Doctor action: Can CONFIRM, REJECT, or mark COMPLETED
        elif user.role == 'doctor':
            if not hasattr(user, 'doctor_profile') or appointment.doctor != user.doctor_profile:
                return Response({"error": "You do not have permission to modify this appointment."}, status=status.HTTP_403_FORBIDDEN)

            if new_status not in ['CONFIRMED', 'REJECTED', 'COMPLETED', 'CANCELLED']:
                return Response({"error": "Invalid status transition."}, status=status.HTTP_400_BAD_REQUEST)

            # Validate transitions
            if appointment.status == 'COMPLETED':
                return Response({"error": "Completed appointments cannot be altered."}, status=status.HTTP_400_BAD_REQUEST)
            if appointment.status in ['CANCELLED', 'REJECTED'] and new_status == 'COMPLETED':
                return Response({"error": "Cannot complete a cancelled or rejected appointment."}, status=status.HTTP_400_BAD_REQUEST)

            appointment.status = new_status
            if doctor_notes is not None:
                appointment.doctor_notes = doctor_notes
            appointment.save()
            return Response(AppointmentSerializer(appointment).data)

        # Admin action: Can update any
        elif user.is_staff or user.role == 'admin':
            if new_status:
                appointment.status = new_status
            if doctor_notes is not None:
                appointment.doctor_notes = doctor_notes
            appointment.save()
            return Response(AppointmentSerializer(appointment).data)

        return Response({"error": "Unauthorized action."}, status=status.HTTP_403_FORBIDDEN)
