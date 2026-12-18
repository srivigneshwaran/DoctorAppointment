from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from datetime import date, time, timedelta
from doctors.models import Specialization, DoctorProfile, Availability
from appointments.models import Appointment

# Create your tests here.
User = get_user_model()

class AppointmentBookingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.spec = Specialization.objects.create(name="General")
        self.doc_user = User.objects.create_user(
            username="doc1", email="doc1@example.com", password="Pass@123", role="doctor"
        )
        self.doctor = DoctorProfile.objects.create(
            user=self.doc_user, specialization=self.spec, qualification="MBBS", consultation_fee=50.00, is_approved=True
        )
        # Add availability on Friday (4)
        Availability.objects.create(
            doctor=self.doctor, day_of_week=4, start_time=time(10, 0), end_time=time(12, 0), slot_duration_minutes=30
        )

        self.patient = User.objects.create_user(
            username="pat1", email="pat1@example.com", password="Pass@123", role="patient"
        )
        self.client.force_authenticate(user=self.patient)

    def test_book_appointment_and_prevent_conflict(self):
        today = date.today()
        days_ahead = (4 - today.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        target_friday = today + timedelta(days=days_ahead)
        date_str = target_friday.strftime("%Y-%m-%d")

        payload = {
            "doctor_id": self.doctor.id,
            "appointment_date": date_str,
            "appointment_time": "10:00:00",
            "reason": "Routine Checkup"
        }
        res = self.client.post("/api/appointments/", payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        appt_id = res.data["id"]

        # Attempt to book the exact same slot -> should fail (conflict prevention)
        res_conflict = self.client.post("/api/appointments/", payload, format='json')
        self.assertEqual(res_conflict.status_code, status.HTTP_400_BAD_REQUEST)

        # Patient cancels appointment
        cancel_res = self.client.patch(f"/api/appointments/{appt_id}/status/", {"status": "CANCELLED"}, format='json')
        self.assertEqual(cancel_res.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_res.data["status"], "CANCELLED")
