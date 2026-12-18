from django.contrib import admin
from .models import PatientProfile

# Register your models here.
@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'gender', 'blood_group', 'emergency_contact')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'blood_group')
