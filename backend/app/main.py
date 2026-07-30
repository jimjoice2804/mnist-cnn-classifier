from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from io import BytesIO

from fastapi import FastAPI, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

from app.config import (
    ALLOWED_CONTENT_TYPES,
    FRONTEND_ORIGIN,
    MAX_UPLOAD_BYTES,
    MODEL_PATH,
)
from app.inference import predict_digit
from app.model import load_model
from app.preprocessing import preprocess_pil_image
from app.schemas import HealthResponse, ModelInfoResponse, PredictionResponse


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.model = load_model(MODEL_PATH)
    yield


app = FastAPI(title="MNIST CNN Classifier API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
def health(request: Request) -> HealthResponse:
    model_loaded = getattr(request.app.state, "model", None) is not None

    return HealthResponse(status="ok", model_loaded=model_loaded)


@app.get("/model-info", response_model=ModelInfoResponse)
def model_info() -> ModelInfoResponse:
    return ModelInfoResponse(
        name="SimpleCNN",
        dataset="MNIST",
        classes=10,
        input_shape=[1, 28, 28],
        test_accuracy=98.11,
    )


@app.post("/predict", response_model=PredictionResponse)
async def predict(request: Request, file: UploadFile) -> PredictionResponse:

    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Only PNG and JPEG images are supported.",
        )

    image_bytes = await file.read(MAX_UPLOAD_BYTES + 1)

    if not image_bytes:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")

    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413, detail="The uploaded image is too large. Max size is 5MB"
        )

    try:
        with Image.open(BytesIO(image_bytes)) as img:
            img.load()
            image_tensor = preprocess_pil_image(img)
    except OSError:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image.",
        )
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail="No visible digit was detected.",
        ) from None

    model = getattr(request.app.state, "model", None)

    if model is None:
        raise HTTPException(
            status_code=503, detail="This prediction model is unavailable."
        )

    predicted_digit, confidence, probability_values = predict_digit(model, image_tensor)

    return PredictionResponse(
        prediction=predicted_digit,
        confidence=confidence,
        probabilities=probability_values,
    )
