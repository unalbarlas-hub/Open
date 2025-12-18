from fastapi import APIRouter, HTTPException, Depends
from models import PaymentIntentCreate, PaymentIntentResponse
from auth import get_current_user_id
import stripe
import os

router = APIRouter(prefix="/api/payments", tags=["Payments"])

# Initialize Stripe
stripe.api_key = os.environ.get("STRIPE_SECRET_KEY", "")

db = None

def set_db(database):
    global db
    db = database

@router.post("/create-intent", response_model=PaymentIntentResponse)
async def create_payment_intent(data: PaymentIntentCreate, user_id: str = Depends(get_current_user_id)):
    """Create a Stripe payment intent"""
    if not stripe.api_key:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    try:
        # Convert to cents
        amount_cents = int(data.amount * 100)
        
        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency=data.currency.lower(),
            metadata={"user_id": user_id}
        )
        
        return PaymentIntentResponse(
            client_secret=intent.client_secret,
            payment_intent_id=intent.id
        )
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/confirm")
async def confirm_payment(payment_intent_id: str, user_id: str = Depends(get_current_user_id)):
    """Confirm a payment (for verification)"""
    if not stripe.api_key:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    try:
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        return {
            "status": intent.status,
            "amount": intent.amount / 100,
            "currency": intent.currency
        }
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/config")
async def get_stripe_config():
    """Get Stripe public key for frontend"""
    public_key = os.environ.get("STRIPE_PUBLIC_KEY", "")
    return {
        "public_key": public_key,
        "is_configured": bool(stripe.api_key)
    }
