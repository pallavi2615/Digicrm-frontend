# import requests

# url="http://192.168.1.54:8001/api/v1/get-balance"

# token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJwYXJ0bmVySWQiOiJFU1AwMDA2MiIsInRpbWVzdGFtcCI6MTc5MTc4NTc4N30=.7Yl34JRAMwt0-IeRk8VnoeAJvKX2BK0FblsiTuNwA54="
# headers ={"Content-Type": "application/json","jwt-token":token}
# response = requests.post(url, headers=headers)
# print(response.text)



import requests

base = "http://192.168.1.54:8001"
token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJwYXJ0bmVySWQiOiJFU1AwMDA2MiIsInRpbWVzdGFtcCI6MTc5MTc5MDg5MH0=.anH-QabDfwIyt1ezG52Y1WC39WgWxdjwxtFE1kckx6o="

headers = {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "jwt-token": token,
}

# Test 1: PAN check
print("=== TEST: PAN Check ===")
r = requests.post(
    f"{base}/api/v1/get-pan-details",
    headers=headers,
    json={"pan": "ABCDE1234F", "name": "RAJESH KUMAR"},
    timeout=30,
)
print(f"Status: {r.status_code}")
print(f"Response: {r.text[:500]}")
print()