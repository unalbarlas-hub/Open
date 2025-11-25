#!/usr/bin/env python3
"""
Detailed QR Ticket Sales Flow Test with Curl Commands
Tests the exact scenario requested with detailed logging
"""

import requests
import json
import random
import time

def print_curl_command(method, url, headers=None, data=None, params=None):
    """Print equivalent curl command"""
    curl_cmd = f"curl -X {method}"
    
    if headers:
        for key, value in headers.items():
            curl_cmd += f" -H '{key}: {value}'"
    
    if data:
        curl_cmd += f" -d '{json.dumps(data)}'"
    
    if params:
        param_str = "&".join([f"{k}={v}" for k, v in params.items()])
        url += f"?{param_str}"
    
    curl_cmd += f" '{url}'"
    print(f"🔧 Curl Command: {curl_cmd}")

def main():
    base_url = "https://bus-manager-3.preview.emergentagent.com"
    api_url = f"{base_url}/api"
    
    print("🎫 Abilet QR Ticket Sales Flow - Detailed Test")
    print("=" * 60)
    
    # Step 1: Register new user
    random_num = random.randint(1000, 9999)
    email = f"qrtest_{random_num}@test.com"
    
    print(f"\n1️⃣ STEP 1: User Registration")
    print(f"Email: {email}")
    
    user_data = {
        "name": "QR Test Player",
        "email": email,
        "password": "test123456"
    }
    
    url = f"{api_url}/auth/register"
    print_curl_command("POST", url, {"Content-Type": "application/json"}, user_data)
    
    response = requests.post(url, json=user_data, headers={"Content-Type": "application/json"}, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ User registration failed")
        return False
    
    data = response.json()
    token = data['token']
    user_id = data['user']['id']
    
    # Step 2: Create Player
    print(f"\n2️⃣ STEP 2: Player Creation (Owner)")
    
    player_data = {
        "company_name": "QR Test Turizm",
        "role": "owner"
    }
    
    headers = {"Content-Type": "application/json", "Authorization": f"Bearer {token}"}
    url = f"{api_url}/players"
    print_curl_command("POST", url, headers, player_data)
    
    response = requests.post(url, json=player_data, headers=headers, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Player creation failed")
        return False
    
    player_data_resp = response.json()
    player_id = player_data_resp['id']
    
    # Step 3: Get Company
    print(f"\n3️⃣ STEP 3: Get Company Information")
    
    url = f"{api_url}/companies/my"
    print_curl_command("GET", url, headers)
    
    response = requests.get(url, headers=headers, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Get company failed")
        return False
    
    companies = response.json()
    company_id = companies[0]['id']
    print(f"✅ Company ID: {company_id}")
    print(f"💰 Company Balance: {companies[0]['balance']} TL")
    
    # Step 4: Add Bus
    print(f"\n4️⃣ STEP 4: Add Bus (34ABC123, 78 seats, Double-Decker)")
    
    bus_data = {
        "plate_number": "34ABC123",
        "capacity": 78,
        "purchase_price": 500000
    }
    
    params = {"company_id": company_id, "is_purchase": "false"}
    url = f"{api_url}/buses"
    print_curl_command("POST", url, headers, bus_data, params)
    
    response = requests.post(url, json=bus_data, headers=headers, params=params, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Bus creation failed")
        return False
    
    bus_data_resp = response.json()
    bus_id = bus_data_resp['id']
    
    # Step 5: Create Route
    print(f"\n5️⃣ STEP 5: Create Route (İstanbul → Ankara)")
    
    route_data = {
        "from_city": "İstanbul",
        "to_city": "Ankara",
        "distance": 450.0,
        "base_price": 500.0,
        "bus_id": bus_id
    }
    
    params = {"company_id": company_id}
    url = f"{api_url}/routes"
    print_curl_command("POST", url, headers, route_data, params)
    
    response = requests.post(url, json=route_data, headers=headers, params=params, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Route creation failed")
        return False
    
    route_data_resp = response.json()
    route_id = route_data_resp['id']
    
    # Step 6: Sell Ticket
    print(f"\n6️⃣ STEP 6: Sell Ticket (Ahmet Yılmaz, Seat 1A)")
    
    ticket_data = {
        "route_id": route_id,
        "passenger_name": "Ahmet Yılmaz",
        "passenger_id_number": "12345678901",
        "passenger_email": "ahmet@test.com",
        "passenger_phone": "05551234567",
        "passenger_nationality": "Türkiye Cumhuriyeti Vatandaşı",
        "seat_number": 1,  # 1A = seat 1
        "price": 500.0
    }
    
    params = {"player_id": player_id}
    url = f"{api_url}/tickets/sell"
    print_curl_command("POST", url, headers, ticket_data, params)
    
    response = requests.post(url, json=ticket_data, headers=headers, params=params, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Ticket sale failed")
        return False
    
    ticket_resp = response.json()
    ticket_number = ticket_resp['ticket_number']
    
    # Step 7: Validate Response
    print(f"\n7️⃣ STEP 7: Response Validation")
    required_fields = ['ticket_number', 'passenger_name', 'passenger_id_number', 
                      'passenger_email', 'passenger_phone', 'passenger_nationality']
    
    print("🔍 Checking required fields:")
    for field in required_fields:
        if field in ticket_resp:
            print(f"  ✅ {field}: {ticket_resp[field]}")
        else:
            print(f"  ❌ {field}: MISSING")
            return False
    
    print(f"🎫 Ticket Number Format: {ticket_number}")
    if ticket_number.startswith('TKT-'):
        print("  ✅ Valid format (TKT-YYYYMMDD-XXXX)")
    else:
        print("  ❌ Invalid format")
        return False
    
    # Step 8: Get Player Tickets
    print(f"\n8️⃣ STEP 8: Get Player Tickets")
    
    url = f"{api_url}/tickets/player/{player_id}"
    print_curl_command("GET", url, headers)
    
    response = requests.get(url, headers=headers, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ Get player tickets failed")
        return False
    
    tickets = response.json()
    print(f"🎫 Total tickets found: {len(tickets)}")
    
    # Step 9: QR Verification
    print(f"\n9️⃣ STEP 9: QR Code Verification")
    
    url = f"{api_url}/tickets/verify/{ticket_number}"
    print_curl_command("GET", url)
    
    response = requests.get(url, timeout=30)
    print(f"📤 Response Status: {response.status_code}")
    print(f"📥 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code != 200:
        print("❌ QR verification failed")
        return False
    
    verify_resp = response.json()
    if verify_resp.get('valid'):
        print(f"✅ QR Verification: {verify_resp.get('message')}")
    else:
        print(f"❌ QR Verification Failed: {verify_resp.get('message')}")
        return False
    
    # Final Summary
    print(f"\n🎉 SUCCESS! QR Ticket Sales Flow Completed")
    print("=" * 60)
    print(f"🎫 Final Ticket Number: {ticket_number}")
    print(f"👤 Passenger: {ticket_resp['passenger_name']}")
    print(f"🚌 Route: {route_data_resp['from_city']} → {route_data_resp['to_city']}")
    print(f"💺 Seat: {ticket_resp['seat_number']}")
    print(f"💰 Price: {ticket_resp['price']} TL")
    print(f"🏢 Company: QR Test Turizm")
    print(f"📱 QR Code Ready for: {ticket_number}")
    
    return True

if __name__ == "__main__":
    success = main()
    if success:
        print("\n✅ All tests passed!")
    else:
        print("\n❌ Some tests failed!")