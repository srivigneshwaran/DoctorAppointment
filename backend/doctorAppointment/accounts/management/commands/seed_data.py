from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from doctors.models import Specialization, DoctorProfile, Availability
from patients.models import PatientProfile
from appointments.models import Appointment
from datetime import date, time, timedelta

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial specializations, users, doctors, and schedules'

    def handle(self, *args, **options):
        self.stdout.write("Seeding data...")

        # 1. Create Admin
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@medicare.com',
                'first_name': 'System',
                'last_name': 'Admin',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        if created:
            admin_user.set_password('Admin@123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Admin created: admin / Admin@123"))

        # 2. Create Specializations
        specs_data = [
            ("Cardiology", "Specialists in heart health, cardiovascular diseases, and hypertension.", "Heart"),
            ("Dermatology", "Expert care for skin, hair, nails, and cosmetic skin treatments.", "Sparkles"),
            ("Pediatrics", "Comprehensive medical care for infants, children, and adolescents.", "Baby"),
            ("Neurology", "Diagnosis and treatment of nervous system disorders and migraines.", "Activity"),
            ("Orthopedics", "Specialized care for bones, joints, ligaments, tendons, and spine.", "Shield"),
            ("General Medicine", "Primary healthcare, preventive medicine, and routine checkups.", "Stethoscope"),
        ]
        spec_objs = {}
        for name, desc, icon in specs_data:
            s, _ = Specialization.objects.get_or_create(name=name, defaults={'description': desc, 'icon': icon})
            spec_objs[name] = s

        # 3. Create Sample Doctors
        doctors_info = [
            {
                'username': 'dr_sarah',
                'email': 'sarah.jenkins@medicare.com',
                'first_name': 'Sarah',
                'last_name': 'Jenkins',
                'specialization': spec_objs['Cardiology'],
                'qualification': 'MD, FACC - Harvard Medical School',
                'experience_years': 12,
                'consultation_fee': 100.00,
                'bio': 'Dr. Sarah Jenkins is a board-certified cardiologist with over a decade of experience in preventive cardiology and heart rhythm management.',
                'clinic_address': 'Room 302, Heart Care Wing, Metro Hospital',
                'phone': '+1 (555) 234-5678',
            },
            {
                'username': 'dr_raj',
                'email': 'raj.patel@medicare.com',
                'first_name': 'Raj',
                'last_name': 'Patel',
                'specialization': spec_objs['Dermatology'],
                'qualification': 'MBBS, MD (Dermatology) - Johns Hopkins',
                'experience_years': 8,
                'consultation_fee': 75.00,
                'bio': 'Dr. Raj Patel specializes in clinical dermatology, acne treatments, and advanced cosmetic therapies.',
                'clinic_address': 'Suite 104, Skin & Wellness Center',
                'phone': '+1 (555) 345-6789',
            },
            {
                'username': 'dr_emily',
                'email': 'emily.chen@medicare.com',
                'first_name': 'Emily',
                'last_name': 'Chen',
                'specialization': spec_objs['Pediatrics'],
                'qualification': 'MD, FAAP - Stanford Children’s Health',
                'experience_years': 10,
                'consultation_fee': 85.00,
                'bio': 'Dr. Emily Chen is passionate about child development, immunizations, and pediatric wellness care.',
                'clinic_address': 'Pediatric Clinic, Floor 2, Central Plaza',
                'phone': '+1 (555) 456-7890',
            },
            {
                'username': 'dr_marcus',
                'email': 'marcus.vance@medicare.com',
                'first_name': 'Marcus',
                'last_name': 'Vance',
                'specialization': spec_objs['General Medicine'],
                'qualification': 'MBBS, MRCGP - Oxford University',
                'experience_years': 15,
                'consultation_fee': 60.00,
                'bio': 'Dr. Marcus Vance is a renowned general physician dedicated to holistic patient wellness and chronic illness management.',
                'clinic_address': 'Main OPD, City Health Care Complex',
                'phone': '+1 (555) 567-8901',
            }
        ]

        created_doctors = []
        for d in doctors_info:
            user, created = User.objects.get_or_create(
                username=d['username'],
                defaults={
                    'email': d['email'],
                    'first_name': d['first_name'],
                    'last_name': d['last_name'],
                    'role': 'doctor',
                    'phone': d['phone'],
                }
            )
            if created:
                user.set_password('Doctor@123')
                user.save()

            doc_profile, _ = DoctorProfile.objects.get_or_create(
                user=user,
                defaults={
                    'specialization': d['specialization'],
                    'qualification': d['qualification'],
                    'experience_years': d['experience_years'],
                    'consultation_fee': d['consultation_fee'],
                    'bio': d['bio'],
                    'clinic_address': d['clinic_address'],
                    'is_approved': True,
                }
            )
            created_doctors.append(doc_profile)

            # Add availability for weekdays (Monday to Friday, 09:00 to 17:00, 30 min slots)
            for day_idx in range(5):  # Mon-Fri
                Availability.objects.get_or_create(
                    doctor=doc_profile,
                    day_of_week=day_idx,
                    defaults={
                        'start_time': time(9, 0),
                        'end_time': time(17, 0),
                        'slot_duration_minutes': 30,
                        'is_active': True,
                    }
                )

        # 4. Create Sample Patient
        patient_user, p_created = User.objects.get_or_create(
            username='john_doe',
            defaults={
                'email': 'john.doe@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'role': 'patient',
                'phone': '+1 (555) 987-6543',
            }
        )
        if p_created:
            patient_user.set_password('Patient@123')
            patient_user.save()

        p_profile, _ = PatientProfile.objects.get_or_create(
            user=patient_user,
            defaults={
                'gender': 'male',
                'blood_group': 'O+',
                'address': '452 Elm Street, Springfield',
                'emergency_contact': '+1 (555) 987-0000',
                'medical_history': 'No major known allergies. Mild seasonal asthma.',
            }
        )

        self.stdout.write(self.style.SUCCESS("Seed data completed successfully!"))
