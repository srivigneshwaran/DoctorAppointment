from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from datetime import date, time, timedelta
from doctors.models import Specialization, DoctorProfile, Availability

# Create your tests here.
User = get_user_model()

class DoctorTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.spec = Specialization.objects.create(name="Cardiology")
        self.user = User.objects.create_user(
            username="dr_heart",
            email="dr_heart@example.com",
            password="DoctorPassword123!",
            role="doctor"
        )
        self.doc_profile = DoctorProfile.objects.create(
            user=self.user,
            specialization=self.spec,
            qualification="MD",
            experience_years=5,
            consultation_fee=80.00,
            is_approved=True
        )
        # Add availability for Monday (0)
        Availability.objects.create(
            doctor=self.doc_profile,
            day_of_week=0,
            start_time=time(9, 0),
            end_time=time(11, 0),
            slot_duration_minutes=30
        )

    def test_get_doctor_list_and_slots(self):
        res = self.client.get("/api/doctors/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 1)

        # Find next Monday's date
        today = date.today()
        days_ahead = (0 - today.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        next_monday = today + timedelta(days=days_ahead)
        date_str = next_monday.strftime("%Y-%m-%d")

        slots_res = self.client.get(f"/api/doctors/{self.doc_profile.id}/slots/?date={date_str}")
        self.assertEqual(slots_res.status_code, status.HTTP_200_OK)
        # 9:00 - 11:00 with 30 min duration should be 4 slots: 09:00, 09:30, 10:00, 10:30
        self.assertEqual(len(slots_res.data["slots"]), 4)
