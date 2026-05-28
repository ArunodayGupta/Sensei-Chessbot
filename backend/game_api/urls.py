from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GameViewSet, study_explorer

router = DefaultRouter()
router.register(r'games', GameViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('study-explorer/', study_explorer, name='study-explorer'),
]
