
from fastapi import APIRouter, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import HTTPException
import jwt
import os
from dotenv import load_dotenv
from database import db
from bson import ObjectId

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


@router.get("/history")
def get_scan_history(
    current_user: dict = Depends(verify_token)
):
    user_id = current_user["sub"]

    scans = db["scans"].find(
        {"user_id": user_id}
    ).sort("created_at", -1)

    history = []

    for scan in scans:
        history.append({
            "scan_id": str(scan["_id"]),
            "website": scan["website"],
            "https_enabled": scan["https_enabled"],
            "ssl_valid": scan["ssl_valid"],
            "security_headers": scan["security_headers"],
            "risk_level": scan["risk_level"],
            "recommendations": scan["recommendations"],
            "http_to_https_redirect": scan.get(
                "http_to_https_redirect"
            ),
            "created_at": scan["created_at"].isoformat()
        })

    return {
        "total_scans": len(history),
        "history": history
    }
