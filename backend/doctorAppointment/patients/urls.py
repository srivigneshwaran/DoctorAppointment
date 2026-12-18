from django.urls import path
from .views import PatientProfileManageView, PatientDetailView

urlpatterns = [
    path('profile/me/', PatientProfileManageView.as_view(), name='patient_profile_me'),
    path('<int:pk>/', PatientDetailView.as_view(), name='patient_detail'),
]
