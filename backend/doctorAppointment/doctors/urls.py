from django.urls import path
from .views import (
    SpecializationListCreateView,
    DoctorListView,
    DoctorDetailView,
    DoctorProfileManageView,
    DoctorAvailabilityListCreateView,
    DoctorAvailabilityDetailView,
    DoctorAvailableSlotsView
)

urlpatterns = [
    path('', DoctorListView.as_view(), name='doctor_list'),
    path('<int:pk>/', DoctorDetailView.as_view(), name='doctor_detail'),
    path('<int:doctor_id>/slots/', DoctorAvailableSlotsView.as_view(), name='doctor_slots'),
    path('profile/me/', DoctorProfileManageView.as_view(), name='doctor_profile_me'),
    path('availability/', DoctorAvailabilityListCreateView.as_view(), name='doctor_availability_list_create'),
    path('availability/<int:pk>/', DoctorAvailabilityDetailView.as_view(), name='doctor_availability_detail'),
    path('specializations/', SpecializationListCreateView.as_view(), name='specialization_list_create'),
]
