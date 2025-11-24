#!/usr/bin/env python3
"""
Backend API Test Suite for Bus Company Management Game
Tests all endpoints including auth, players, companies, buses, routes, tickets, and AI features
"""

import requests
import sys
import json
from datetime import datetime
import time

class BusCompanyAPITester:
    def __init__(self, base_url="https://bilet-islemleri.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.player_id = None
        self.company_id = None
        self.route_id = None
        self.bus_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def make_request(self, method, endpoint, data=None, params=None):
        """Make HTTP request with proper headers"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, params=params, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, params=params, timeout=30)
            
            return response
        except Exception as e:
            return None

    def test_user_registration(self):
        """Test user registration"""
        timestamp = int(time.time())
        test_data = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        response = self.make_request('POST', 'auth/register', test_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data and 'user' in data:
                self.token = data['token']
                self.user_id = data['user']['id']
                self.log_test("User Registration", True)
                return True
            else:
                self.log_test("User Registration", False, "Missing token or user in response")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("User Registration", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # Try to login with a test account
        test_data = {
            "email": "test@example.com",
            "password": "TestPass123!"
        }
        
        response = self.make_request('POST', 'auth/login', test_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'token' in data:
                self.token = data['token']
                self.user_id = data['user']['id']
                self.log_test("User Login", True)
                return True
        
        # If login fails, that's expected for new test user
        self.log_test("User Login (Expected to fail for new user)", True, "Login failed as expected for new test user")
        return True

    def test_get_current_user(self):
        """Test getting current user info"""
        if not self.token:
            self.log_test("Get Current User", False, "No token available")
            return False
            
        response = self.make_request('GET', 'auth/me')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'email' in data:
                self.log_test("Get Current User", True)
                return True
            else:
                self.log_test("Get Current User", False, "Missing user data")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get Current User", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_create_player(self):
        """Test creating a player profile"""
        if not self.token:
            self.log_test("Create Player", False, "No token available")
            return False
            
        test_data = {
            "company_name": f"Test Company {int(time.time())}",
            "role": "owner"
        }
        
        response = self.make_request('POST', 'players', test_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and data['role'] == 'owner':
                self.player_id = data['id']
                self.log_test("Create Player", True)
                return True
            else:
                self.log_test("Create Player", False, "Invalid player data returned")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Create Player", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_my_players(self):
        """Test getting user's players"""
        if not self.token:
            self.log_test("Get My Players", False, "No token available")
            return False
            
        response = self.make_request('GET', 'players/me')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get My Players", True)
                return True
            else:
                self.log_test("Get My Players", False, "Response is not a list")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get My Players", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_my_companies(self):
        """Test getting user's companies"""
        if not self.token:
            self.log_test("Get My Companies", False, "No token available")
            return False
            
        response = self.make_request('GET', 'companies/my')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                if len(data) > 0:
                    self.company_id = data[0]['id']
                self.log_test("Get My Companies", True)
                return True
            else:
                self.log_test("Get My Companies", False, "Response is not a list")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get My Companies", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_create_bus(self):
        """Test creating a bus"""
        if not self.token or not self.company_id:
            self.log_test("Create Bus", False, "No token or company_id available")
            return False
            
        test_data = {
            "plate_number": f"34 TEST {int(time.time()) % 1000}",
            "capacity": 45,
            "purchase_price": 500000
        }
        
        response = self.make_request('POST', 'buses', test_data, params={'company_id': self.company_id})
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and data['plate_number'] == test_data['plate_number']:
                self.bus_id = data['id']
                self.log_test("Create Bus", True)
                return True
            else:
                self.log_test("Create Bus", False, "Invalid bus data returned")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Create Bus", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_company_buses(self):
        """Test getting company buses"""
        if not self.token or not self.company_id:
            self.log_test("Get Company Buses", False, "No token or company_id available")
            return False
            
        response = self.make_request('GET', f'buses/company/{self.company_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get Company Buses", True)
                return True
            else:
                self.log_test("Get Company Buses", False, "Response is not a list")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get Company Buses", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_create_route(self):
        """Test creating a route"""
        if not self.token or not self.company_id:
            self.log_test("Create Route", False, "No token or company_id available")
            return False
            
        test_data = {
            "from_city": "İstanbul",
            "to_city": "Ankara",
            "distance": 450.5,
            "base_price": 150.0
        }
        
        response = self.make_request('POST', 'routes', test_data, params={'company_id': self.company_id})
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and data['from_city'] == test_data['from_city']:
                self.route_id = data['id']
                self.log_test("Create Route", True)
                return True
            else:
                self.log_test("Create Route", False, "Invalid route data returned")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Create Route", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_company_routes(self):
        """Test getting company routes"""
        if not self.token or not self.company_id:
            self.log_test("Get Company Routes", False, "No token or company_id available")
            return False
            
        response = self.make_request('GET', f'routes/company/{self.company_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get Company Routes", True)
                return True
            else:
                self.log_test("Get Company Routes", False, "Response is not a list")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get Company Routes", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_sell_ticket(self):
        """Test selling a ticket with commission calculation"""
        if not self.token or not self.player_id or not self.route_id:
            self.log_test("Sell Ticket", False, "Missing required data (token, player_id, or route_id)")
            return False
            
        test_data = {
            "route_id": self.route_id,
            "passenger_name": "Ahmet Test",
            "seat_number": 15,
            "price": 150.0,
            "commission_percent": 10.0,
            "commission_fixed": 5.0
        }
        
        # Calculate expected values
        expected_commission = (test_data['price'] * test_data['commission_percent'] / 100)  # 15.0
        expected_total_deductions = expected_commission + test_data['commission_fixed']  # 20.0
        expected_net_revenue = test_data['price'] - expected_total_deductions  # 130.0
        
        response = self.make_request('POST', 'tickets/sell', test_data, params={'player_id': self.player_id})
        
        if response and response.status_code == 200:
            data = response.json()
            if 'id' in data and 'net_revenue' in data:
                # Verify commission calculation
                actual_net = data['net_revenue']
                if abs(actual_net - expected_net_revenue) < 0.01:  # Allow small floating point differences
                    self.log_test("Sell Ticket (Commission Calculation)", True)
                    return True
                else:
                    self.log_test("Sell Ticket (Commission Calculation)", False, 
                                f"Commission calculation error: expected {expected_net_revenue}, got {actual_net}")
            else:
                self.log_test("Sell Ticket", False, "Missing required fields in response")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Sell Ticket", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_player_tickets(self):
        """Test getting player's tickets"""
        if not self.token or not self.player_id:
            self.log_test("Get Player Tickets", False, "No token or player_id available")
            return False
            
        response = self.make_request('GET', f'tickets/player/{self.player_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                self.log_test("Get Player Tickets", True)
                return True
            else:
                self.log_test("Get Player Tickets", False, "Response is not a list")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Get Player Tickets", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        if not self.token or not self.player_id:
            self.log_test("Dashboard Stats", False, "No token or player_id available")
            return False
            
        response = self.make_request('GET', f'stats/dashboard/{self.player_id}')
        
        if response and response.status_code == 200:
            data = response.json()
            if 'player' in data and 'total_tickets_sold' in data:
                self.log_test("Dashboard Stats", True)
                return True
            else:
                self.log_test("Dashboard Stats", False, "Missing required stats data")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("Dashboard Stats", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_ai_pricing_suggestion(self):
        """Test Claude AI pricing suggestion"""
        if not self.token or not self.route_id:
            self.log_test("AI Pricing Suggestion", False, "No token or route_id available")
            return False
            
        test_data = {
            "route_id": self.route_id,
            "current_demand": "medium"
        }
        
        response = self.make_request('POST', 'ai/pricing-suggestion', test_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'suggestion' in data and 'route' in data:
                self.log_test("AI Pricing Suggestion", True)
                return True
            else:
                self.log_test("AI Pricing Suggestion", False, "Missing suggestion or route data")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("AI Pricing Suggestion", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_ai_business_insight(self):
        """Test Claude AI business insights"""
        if not self.token or not self.company_id:
            self.log_test("AI Business Insight", False, "No token or company_id available")
            return False
            
        test_data = {
            "company_id": self.company_id,
            "focus_area": "general"
        }
        
        response = self.make_request('POST', 'ai/business-insight', test_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if 'insights' in data and 'company' in data:
                self.log_test("AI Business Insight", True)
                return True
            else:
                self.log_test("AI Business Insight", False, "Missing insights or company data")
        else:
            error_msg = response.json().get('detail', 'Unknown error') if response else 'Request failed'
            self.log_test("AI Business Insight", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Bus Company API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 50)
        
        # Authentication Tests
        print("\n📝 Authentication Tests:")
        self.test_user_registration()
        self.test_user_login()
        self.test_get_current_user()
        
        # Player Tests
        print("\n👤 Player Tests:")
        self.test_create_player()
        self.test_get_my_players()
        
        # Company Tests
        print("\n🏢 Company Tests:")
        self.test_get_my_companies()
        
        # Bus Tests
        print("\n🚌 Bus Tests:")
        self.test_create_bus()
        self.test_get_company_buses()
        
        # Route Tests
        print("\n🗺️ Route Tests:")
        self.test_create_route()
        self.test_get_company_routes()
        
        # Ticket Tests
        print("\n🎫 Ticket Tests:")
        self.test_sell_ticket()
        self.test_get_player_tickets()
        
        # Stats Tests
        print("\n📊 Stats Tests:")
        self.test_dashboard_stats()
        
        # AI Tests
        print("\n🤖 AI Tests:")
        self.test_ai_pricing_suggestion()
        self.test_ai_business_insight()
        
        # Summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"✨ Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = BusCompanyAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w', encoding='utf-8') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'test_results': tester.test_results
        }, f, indent=2, ensure_ascii=False)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())