from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

# Create your tests here.
User = get_user_model()

class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_patient_registration_and_login(self):
        reg_payload = {
            "username": "alice",
            "email": "alice@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
            "role": "patient",
            "first_name": "Alice",
            "last_name": "Smith"
        }
        res = self.client.post("/api/accounts/register/", reg_payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("tokens", res.data)
        self.assertIn("access", res.data["tokens"])

        # Login with email
        login_payload = {
            "username": "alice@example.com",
            "password": "Password123!"
        }
        res_login = self.client.post("/api/accounts/login/", login_payload, format='json')
        self.assertEqual(res_login.status_code, status.HTTP_200_OK)
        self.assertIn("access", res_login.data)
        self.assertEqual(res_login.data["user"]["role"], "patient")

    def test_patient_registration_ignores_empty_specialization_id(self):
        reg_payload = {
            "username": "bob",
            "email": "bob@example.com",
            "password": "Password123!",
            "confirm_password": "Password123!",
            "role": "patient",
            "first_name": "Bob",
            "last_name": "Jones",
            "specialization_id": "",
        }
        res = self.client.post("/api/accounts/register/", reg_payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_list_endpoints_return_arrays(self):
        res_docs = self.client.get("/api/doctors/")
        self.assertEqual(res_docs.status_code, status.HTTP_200_OK)
        self.assertIsInstance(res_docs.data, list)

        res_specs = self.client.get("/api/doctors/specializations/")
        self.assertEqual(res_specs.status_code, status.HTTP_200_OK)
        self.assertIsInstance(res_specs.data, list)

    def test_unauthorized_access(self):
        # Accessing me without token
        res = self.client.get("/api/accounts/me/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
