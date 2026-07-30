from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool


class ModelInfoResponse(BaseModel):
    name: str
    dataset: str
    classes: int
    input_shape: list[int]
    test_accuracy: float


class PredictionResponse(BaseModel):
    prediction: int
    confidence: float
    probabilities: list[float]
