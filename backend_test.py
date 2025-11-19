#!/usr/bin/env python3
"""
Backend API Testing for Turkish Travel App (Otobüs/Minibüs Bilet Sistemi)
Tests all backend endpoints with realistic Turkish data
"""

import requests
import json
import sys
from datetime import datetime, timedelta
import uuid

# Backend URL from environment
BACKEND_URL = "https://smart-ticket-app-2.preview.emergentagent.com/api"

class TravelAppTester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.auth_token = None
        self.user_data = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details or {}
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def test_root_endpoint(self):
        """Test root API endpoint"""
        try:
            response = requests.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                self.log_result("Root Endpoint", True, f"API running: {data.get('message', 'OK')}")
                return True
            else:
                self.log_result("Root Endpoint", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Root Endpoint", False, f"Connection error: {str(e)}")
            return False
    
    def test_auth_register(self):
        """Test user registration"""
        try:
            # Use realistic Turkish user data
            user_data = {
                "email": f"mehmet.yilmaz.{uuid.uuid4().hex[:8]}@gmail.com",
                "password": "GüvenliŞifre123!",
                "full_name": "Mehmet Yılmaz",
                "auth_provider": "email"
            }
            
            response = requests.post(f"{self.base_url}/auth/register", json=user_data)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data and "user" in data:
                    self.auth_token = data["access_token"]
                    self.user_data = data["user"]
                    self.log_result("Auth Register", True, f"User registered: {data['user']['full_name']}")
                    return True
                else:
                    self.log_result("Auth Register", False, "Missing token or user data", {"response": data})
                    return False
            else:
                self.log_result("Auth Register", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Auth Register", False, f"Error: {str(e)}")
            return False
    
    def test_auth_login(self):
        """Test user login"""
        if not self.user_data:
            self.log_result("Auth Login", False, "No user data from registration")
            return False
            
        try:
            login_data = {
                "email": self.user_data["email"],
                "password": "GüvenliŞifre123!"
            }
            
            response = requests.post(f"{self.base_url}/auth/login", json=login_data)
            
            if response.status_code == 200:
                data = response.json()
                if "access_token" in data:
                    self.log_result("Auth Login", True, f"Login successful for {data['user']['full_name']}")
                    return True
                else:
                    self.log_result("Auth Login", False, "Missing access token", {"response": data})
                    return False
            else:
                self.log_result("Auth Login", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Auth Login", False, f"Error: {str(e)}")
            return False
    
    def test_auth_me(self):
        """Test get current user endpoint"""
        if not self.auth_token:
            self.log_result("Auth Me", False, "No auth token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.get(f"{self.base_url}/auth/me", headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "full_name" in data:
                    self.log_result("Auth Me", True, f"User profile retrieved: {data['full_name']}")
                    return True
                else:
                    self.log_result("Auth Me", False, "Invalid user data", {"response": data})
                    return False
            else:
                self.log_result("Auth Me", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Auth Me", False, f"Error: {str(e)}")
            return False
    
    def test_cities_api(self):
        """Test cities endpoint"""
        try:
            response = requests.get(f"{self.base_url}/cities")
            
            if response.status_code == 200:
                cities = response.json()
                if isinstance(cities, list) and len(cities) > 0:
                    # Check for Turkish cities
                    city_names = [city["name"] for city in cities]
                    expected_cities = ["Istanbul", "Ankara", "İzmir", "Antalya"]
                    found_cities = [city for city in expected_cities if city in city_names]
                    
                    if len(found_cities) >= 3:
                        self.log_result("Cities API", True, f"Found {len(cities)} cities including: {', '.join(found_cities)}")
                        return True
                    else:
                        self.log_result("Cities API", False, f"Missing expected Turkish cities. Found: {city_names}")
                        return False
                else:
                    self.log_result("Cities API", False, "Empty or invalid cities list", {"response": cities})
                    return False
            else:
                self.log_result("Cities API", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Cities API", False, f"Error: {str(e)}")
            return False
    
    def test_trip_search(self):
        """Test trip search with auto-seeding"""
        try:
            # Search for Istanbul to Ankara trips
            search_data = {
                "from_city": "Istanbul",
                "to_city": "Ankara",
                "date": "2025-01-20"
            }
            
            response = requests.post(f"{self.base_url}/trips/search", json=search_data)
            print(f"DEBUG: Trip search response status: {response.status_code}")
            print(f"DEBUG: Trip search response: {response.text[:500]}")
            
            if response.status_code == 200:
                trips = response.json()
                print(f"DEBUG: Found {len(trips)} trips")
                if isinstance(trips, list) and len(trips) > 0:
                    # Verify trip data structure
                    first_trip = trips[0]
                    required_fields = ["id", "company_name", "from_city", "to_city", "departure_time", "price"]
                    missing_fields = [field for field in required_fields if field not in first_trip]
                    
                    if not missing_fields:
                        self.log_result("Trip Search", True, f"Found {len(trips)} trips from {search_data['from_city']} to {search_data['to_city']}")
                        return trips[0]["id"]  # Return first trip ID for seat testing
                    else:
                        self.log_result("Trip Search", False, f"Missing fields in trip data: {missing_fields}")
                        return None
                else:
                    self.log_result("Trip Search", False, "No trips found", {"response": trips})
                    return None
            else:
                self.log_result("Trip Search", False, f"Status {response.status_code}", {"response": response.text})
                return None
        except Exception as e:
            self.log_result("Trip Search", False, f"Error: {str(e)}")
            return None
    
    def test_seat_management(self, trip_id):
        """Test seat map generation"""
        if not trip_id:
            self.log_result("Seat Management", False, "No trip ID available")
            return None
            
        try:
            response = requests.get(f"{self.base_url}/trips/{trip_id}/seats")
            
            if response.status_code == 200:
                seat_data = response.json()
                if "seats" in seat_data and isinstance(seat_data["seats"], list):
                    seats = seat_data["seats"]
                    if len(seats) == 45:  # Expected 45 seats for 2+2 layout
                        available_seats = [s for s in seats if s["status"] == "available"]
                        self.log_result("Seat Management", True, f"Generated seat map: {len(seats)} total seats, {len(available_seats)} available")
                        return available_seats[:2]  # Return first 2 available seats for booking test
                    else:
                        self.log_result("Seat Management", False, f"Expected 45 seats, got {len(seats)}")
                        return None
                else:
                    self.log_result("Seat Management", False, "Invalid seat data structure", {"response": seat_data})
                    return None
            else:
                self.log_result("Seat Management", False, f"Status {response.status_code}", {"response": response.text})
                return None
        except Exception as e:
            self.log_result("Seat Management", False, f"Error: {str(e)}")
            return None
    
    def test_booking_creation(self, trip_id, available_seats):
        """Test booking creation"""
        if not self.auth_token or not trip_id or not available_seats:
            self.log_result("Booking Creation", False, "Missing auth token, trip ID, or available seats")
            return None
            
        try:
            seat_numbers = [seat["number"] for seat in available_seats]
            booking_data = {
                "trip_id": trip_id,
                "user_id": self.user_data["id"],
                "passenger_name": "Ayşe Demir",
                "passenger_phone": "+90 532 123 4567",
                "passenger_email": "ayse.demir@gmail.com",
                "seat_numbers": seat_numbers,
                "total_price": 350.0 * len(seat_numbers)
            }
            
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.post(f"{self.base_url}/bookings", json=booking_data, headers=headers)
            
            if response.status_code == 200:
                booking = response.json()
                if "id" in booking and "seat_numbers" in booking:
                    self.log_result("Booking Creation", True, f"Booking created: ID {booking['id']}, Seats: {booking['seat_numbers']}")
                    return booking["id"]
                else:
                    self.log_result("Booking Creation", False, "Invalid booking response", {"response": booking})
                    return None
            else:
                self.log_result("Booking Creation", False, f"Status {response.status_code}", {"response": response.text})
                return None
        except Exception as e:
            self.log_result("Booking Creation", False, f"Error: {str(e)}")
            return None
    
    def test_my_bookings(self):
        """Test get my bookings"""
        if not self.auth_token:
            self.log_result("My Bookings", False, "No auth token available")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.get(f"{self.base_url}/bookings/my", headers=headers)
            
            if response.status_code == 200:
                bookings = response.json()
                if isinstance(bookings, list):
                    self.log_result("My Bookings", True, f"Retrieved {len(bookings)} bookings")
                    return True
                else:
                    self.log_result("My Bookings", False, "Invalid bookings response", {"response": bookings})
                    return False
            else:
                self.log_result("My Bookings", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("My Bookings", False, f"Error: {str(e)}")
            return False
    
    def test_get_booking(self, booking_id):
        """Test get specific booking"""
        if not self.auth_token or not booking_id:
            self.log_result("Get Booking", False, "Missing auth token or booking ID")
            return False
            
        try:
            headers = {"Authorization": f"Bearer {self.auth_token}"}
            response = requests.get(f"{self.base_url}/bookings/{booking_id}", headers=headers)
            
            if response.status_code == 200:
                booking = response.json()
                if "id" in booking and booking["id"] == booking_id:
                    self.log_result("Get Booking", True, f"Retrieved booking: {booking['passenger_name']}")
                    return True
                else:
                    self.log_result("Get Booking", False, "Booking ID mismatch", {"response": booking})
                    return False
            else:
                self.log_result("Get Booking", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("Get Booking", False, f"Error: {str(e)}")
            return False
    
    def test_ai_travel_assistant(self):
        """Test AI travel assistant"""
        try:
            ai_request = {
                "message": "İstanbul'dan Ankara'ya nasıl gidebilirim? En uygun seçenekler neler?",
                "user_id": self.user_data["id"] if self.user_data else "test_user"
            }
            
            response = requests.post(f"{self.base_url}/ai/travel-assistant", json=ai_request)
            
            if response.status_code == 200:
                ai_response = response.json()
                if "response" in ai_response and ai_response["response"]:
                    # Check if response is in Turkish
                    response_text = ai_response["response"].lower()
                    turkish_indicators = ["istanbul", "ankara", "otobüs", "seyahat", "bilet", "türkiye"]
                    found_indicators = [word for word in turkish_indicators if word in response_text]
                    
                    if len(found_indicators) >= 2:
                        self.log_result("AI Travel Assistant", True, f"AI responded in Turkish with travel advice (found: {', '.join(found_indicators)})")
                        return True
                    else:
                        self.log_result("AI Travel Assistant", False, f"AI response may not be in Turkish or travel-related: {ai_response['response'][:100]}...")
                        return False
                else:
                    self.log_result("AI Travel Assistant", False, "Empty AI response", {"response": ai_response})
                    return False
            else:
                self.log_result("AI Travel Assistant", False, f"Status {response.status_code}", {"response": response.text})
                return False
        except Exception as e:
            self.log_result("AI Travel Assistant", False, f"Error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print(f"🚀 Starting Turkish Travel App Backend Tests")
        print(f"Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test sequence
        if not self.test_root_endpoint():
            print("❌ Root endpoint failed - stopping tests")
            return self.generate_summary()
        
        # Auth tests
        if not self.test_auth_register():
            print("❌ Registration failed - skipping auth-dependent tests")
        else:
            self.test_auth_login()
            self.test_auth_me()
        
        # Cities test
        self.test_cities_api()
        
        # Trip and booking tests
        trip_id = self.test_trip_search()
        if trip_id:
            available_seats = self.test_seat_management(trip_id)
            if available_seats and self.auth_token:
                booking_id = self.test_booking_creation(trip_id, available_seats)
                self.test_my_bookings()
                if booking_id:
                    self.test_get_booking(booking_id)
        
        # AI assistant test
        self.test_ai_travel_assistant()
        
        return self.generate_summary()
    
    def generate_summary(self):
        """Generate test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        passed = len([r for r in self.test_results if r["success"]])
        failed = len([r for r in self.test_results if not r["success"]])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"Success Rate: {(passed/total*100):.1f}%" if total > 0 else "0%")
        
        if failed > 0:
            print("\n🔍 FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  ❌ {result['test']}: {result['message']}")
        
        return {
            "total": total,
            "passed": passed,
            "failed": failed,
            "results": self.test_results
        }

if __name__ == "__main__":
    tester = TravelAppTester()
    summary = tester.run_all_tests()
    
    # Exit with error code if tests failed
    if summary["failed"] > 0:
        sys.exit(1)
    else:
        print("\n🎉 All tests passed!")
        sys.exit(0)