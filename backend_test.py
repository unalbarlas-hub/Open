import requests
import sys
from datetime import datetime

class AtlasAPITester:
    def __init__(self, base_url="https://atlas-software.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {str(response_data)[:200]}")
                except:
                    pass
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:500]}")
                self.failed_tests.append({
                    "test": name,
                    "endpoint": endpoint,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })

            return success, response.json() if response.status_code < 400 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "endpoint": endpoint,
                "error": str(e)
            })
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/healthz",
            200
        )
        return success

    def test_login(self, email, password):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "api/auth/login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "api/auth/me",
            200
        )
        return success

    def test_get_solutions(self):
        """Test get solutions"""
        success, response = self.run_test(
            "Get Solutions",
            "GET",
            "api/solutions",
            200
        )
        if success:
            print(f"   Found {len(response)} solutions")
        return success

    def test_get_sectors(self):
        """Test get sectors"""
        success, response = self.run_test(
            "Get Sectors",
            "GET",
            "api/sectors",
            200
        )
        if success:
            print(f"   Found {len(response)} sectors")
        return success

    def test_get_references(self):
        """Test get references"""
        success, response = self.run_test(
            "Get References",
            "GET",
            "api/references",
            200
        )
        if success:
            print(f"   Found {len(response)} references")
        return success

    def test_get_careers(self):
        """Test get careers"""
        success, response = self.run_test(
            "Get Careers",
            "GET",
            "api/careers",
            200
        )
        if success:
            print(f"   Found {len(response)} careers")
        return success

    def test_get_settings(self):
        """Test get settings"""
        success, response = self.run_test(
            "Get Settings",
            "GET",
            "api/settings",
            200
        )
        return success

    def test_submit_contact_form(self):
        """Test contact form submission"""
        success, response = self.run_test(
            "Submit Contact Form",
            "POST",
            "api/contact",
            200,
            data={
                "name": "Test User",
                "company": "Test Company",
                "email": "test@example.com",
                "phone": "+90 555 123 4567",
                "topic": "demo",
                "message": "This is a test message from automated testing",
                "consent": True
            }
        )
        return success

    def test_admin_get_contacts(self):
        """Test admin get contacts"""
        success, response = self.run_test(
            "Admin Get Contacts",
            "GET",
            "api/admin/contacts",
            200
        )
        if success:
            print(f"   Found {len(response)} contacts")
        return success

    def test_unauthorized_access(self):
        """Test unauthorized access to admin endpoint"""
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        success, response = self.run_test(
            "Unauthorized Access (should fail)",
            "GET",
            "api/admin/contacts",
            401
        )
        
        # Restore token
        self.token = temp_token
        return success

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("📊 TEST SUMMARY")
        print("="*60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for i, test in enumerate(self.failed_tests, 1):
                print(f"\n{i}. {test['test']}")
                print(f"   Endpoint: {test.get('endpoint', 'N/A')}")
                if 'error' in test:
                    print(f"   Error: {test['error']}")
                else:
                    print(f"   Expected: {test.get('expected', 'N/A')}, Got: {test.get('actual', 'N/A')}")
                    print(f"   Response: {test.get('response', 'N/A')[:200]}")
        
        print("\n" + "="*60)

def main():
    print("🚀 Starting Atlas Yazılım API Tests")
    print("="*60)
    
    tester = AtlasAPITester()
    
    # Test 1: Health Check
    print("\n📋 PUBLIC ENDPOINTS")
    print("-"*60)
    tester.test_health_check()
    
    # Test 2: Get public data
    tester.test_get_solutions()
    tester.test_get_sectors()
    tester.test_get_references()
    tester.test_get_careers()
    tester.test_get_settings()
    
    # Test 3: Contact form
    tester.test_submit_contact_form()
    
    # Test 4: Authentication
    print("\n📋 AUTHENTICATION")
    print("-"*60)
    if not tester.test_login("admin@atlasyazilim.com.tr", "Atlas2025!"):
        print("\n❌ Login failed - stopping admin tests")
        tester.print_summary()
        return 1
    
    tester.test_get_me()
    
    # Test 5: Unauthorized access
    tester.test_unauthorized_access()
    
    # Test 6: Admin endpoints
    print("\n📋 ADMIN ENDPOINTS")
    print("-"*60)
    tester.test_admin_get_contacts()
    
    # Print summary
    tester.print_summary()
    
    # Return exit code
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())
