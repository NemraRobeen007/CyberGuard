
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
import os
from dotenv import load_dotenv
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


@router.get("/reports")
def get_scan_reports(
    current_user: dict = Depends(verify_token)
):
    user_id = current_user["sub"]

    scans = list(
        db["scans"].find(
            {"user_id": user_id}
        )
    )

    total_scans = len(scans)

    high_risk = sum(
        1 for scan in scans
        if scan.get("risk_level") == "High"
    )

    medium_risk = sum(
        1 for scan in scans
        if scan.get("risk_level") == "Medium"
    )

    low_risk = sum(
        1 for scan in scans
        if scan.get("risk_level") == "Low"
    )

    https_enabled = sum(
        1 for scan in scans
        if scan.get("https_enabled") is True
    )

    ssl_valid = sum(
        1 for scan in scans
        if scan.get("ssl_valid") is True
    )

    ssl_invalid = sum(
        1 for scan in scans
        if scan.get("ssl_valid") is False
    )

    return {
        "total_scans": total_scans,
        "risk_summary": {
            "high": high_risk,
            "medium": medium_risk,
            "low": low_risk
        },
        "https_enabled": https_enabled,
        "ssl_valid": ssl_valid,
        "ssl_invalid": ssl_invalid
    }
