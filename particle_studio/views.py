from django.shortcuts import render
from django.http import HttpResponse

# Create your views here.


# def home(request):
#     return HttpResponse("""
#         <h1>Hand Gesture Particle Studio</h1>
#         <p>Django server is working successfully!</p>
#     """)

def home(request):
    return render(request, 'studio/index.html')
