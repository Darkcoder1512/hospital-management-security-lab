from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from hospital.views import PatientViewSet, DoctorViewSet, NurseViewSet

router = routers.DefaultRouter()
router.register(r'patients', PatientViewSet)
router.register(r'doctors', DoctorViewSet)
router.register(r'nurses', NurseViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/auth/', include('hospital.auth_urls')),
]