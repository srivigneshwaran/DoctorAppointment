from django.contrib import admin
from .models import Specialization, DoctorProfile, Availability

# Register your models here.
@admin.register(Specialization)
class SpecializationAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'icon')
    search_fields = ('name',)

class AvailabilityInline(admin.TabularInline):
    model = Availability
    extra = 1

@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'specialization', 'qualification', 'experience_years', 'consultation_fee', 'is_approved')
    list_filter = ('specialization', 'is_approved')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'qualification')
    inlines = [AvailabilityInline]

@admin.register(Availability)
class AvailabilityAdmin(admin.ModelAdmin):
    list_display = ('id', 'doctor', 'day_of_week', 'start_time', 'end_time', 'slot_duration_minutes', 'is_active')
    list_filter = ('day_of_week', 'is_active')
