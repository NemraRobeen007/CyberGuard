
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, HttpUrl
import httpx
import socket
import ipaddress
import jwt
import os
from datetime import datetime, timezone
from dotenv import load_dotenv
from urllib.parse import urlparse
from database import db

load_dotenv()

router = APIRouter()
security = HTTPBearer(auto_error=False)


def verify_token(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Please login first. Token is missing."
        )

    token = credentials.credentials
    secret_key = os.getenv("JWT_SECRET")

    if not secret_key:
        raise HTTPException(
            status_code=500,
            detail="JWT secret is not configured."
        )

    try:
        payload = jwt.decode(
            token,
            secret_key,
            algorithms=["HS256"]
        )

        if not payload.get("sub"):
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token."
            )

        return payload

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token. Please login again."
        )


class ScanRequest(BaseModel):
    url: HttpUrl


def is_public_host(hostname):
    try:
        results = socket.getaddrinfo(hostname, None)

        for result in results:
            ip = ipaddress.ip_address(result[4][0])

            if not ip.is_global:
                return False

        return True

    except Exception:
        return False


@router.post("/scan")
async def scan_website(
    request: ScanRequest,
    current_user: dict = Depends(verify_token)
):
    url = str(request.url)
    parsed_url = urlparse(url)

    if parsed_url.scheme not in ["http", "https"]:
        raise HTTPException(
            status_code=400,
            detail="Only HTTP and HTTPS URLs are allowed."
        )

    hostname = parsed_url.hostname

    if not hostname or not is_public_host(hostname):
        raise HTTPException(
            status_code=400,
            detail="Private or invalid websites are not allowed."
        )

    results = {
        "website": hostname,
        "https_enabled": parsed_url.scheme == "https",
        "ssl_valid": None,
        "security_headers": {},
        "risk_level": "Low",
        "recommendations": []
    }

    if parsed_url.scheme == "http":
        results["recommendations"].append(
            "Enable HTTPS to protect website communication."
        )

    try:
        async with httpx.AsyncClient(
            timeout=10.0,
            follow_redirects=False,
            verify=True,
            trust_env=False
        ) as client:

            response = await client.get(url)

            if 300 <= response.status_code < 400:
                location = response.headers.get("location", "")

                results["http_to_https_redirect"] = (
                    location.startswith("https://")
                )
            else:
                results["http_to_https_redirect"] = (
                    parsed_url.scheme == "https"
                )

            headers = response.headers

            required_headers = [
                "strict-transport-security",
                "content-security-policy",
                "x-content-type-options",
                "x-frame-options"
            ]

            for header in required_headers:
                present = header in headers
                results["security_headers"][header] = present

                if not present:
                    results["recommendations"].append(
                        f"Add the {header} security header."
                    )

        if parsed_url.scheme == "https":
            results["ssl_valid"] = True

    except httpx.ConnectError:
        if parsed_url.scheme == "https":
            results["ssl_valid"] = False

        raise HTTPException(
            status_code=400,
            detail="Connection or TLS certificate verification failed."
        )

    except httpx.RequestError:
        raise HTTPException(
            status_code=400,
            detail="Unable to connect to the website."
        )

    missing_headers = sum(
        not value for value in results["security_headers"].values()
    )

    if not results["https_enabled"] or results["ssl_valid"] is False:
        results["risk_level"] = "High"
    elif missing_headers >= 3:
        results["risk_level"] = "High"
    elif missing_headers > 0:
        results["risk_level"] = "Medium"

    # Save scan result in MongoDB
    scan_record = {
        "user_id": current_user["sub"],
        "website": results["website"],
        "https_enabled": results["https_enabled"],
        "ssl_valid": results["ssl_valid"],
        "security_headers": results["security_headers"],
        "risk_level": results["risk_level"],
        "recommendations": results["recommendations"],
        "http_to_https_redirect": results.get(
            "http_to_https_redirect"
        ),
        "created_at": datetime.now(timezone.utc)
    }

    try:
        saved_scan = db["scans"].insert_one(scan_record)
        results["scan_id"] = str(saved_scan.inserted_id)
        results["saved"] = True

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Scan completed, but result could not be saved in database."
        )

    return results
