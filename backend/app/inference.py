from pathlib import Path

import torch
import torch.nn.functional as F

from app.model import SimpleCNN, load_model
from app.preprocessing import preprocess_image


def main() -> None:
    backend_dir = Path(__file__).resolve().parent.parent
    weights_path = backend_dir / "models" / "simple_cnn_mnist.pth"

    image_path = backend_dir / "sample_images" / "digit.jpg"

    model = load_model(weights_path)

    image_tensor = preprocess_image(image_path)

    predict_digit_result = predict_digit(model, image_tensor)
    print(f"Result from predict digit. Predict digit:{predict_digit_result}")


def predict_digit(
    model: SimpleCNN, image: torch.Tensor
) -> tuple[int, float, list[float]]:

    with torch.inference_mode():
        logits = model(image)
        probabilities = F.softmax(logits, dim=1)
        probability_values = probabilities.squeeze(0).tolist()
        prediction = torch.argmax(probabilities, dim=1)
        predicted_digit = int(prediction.item())
        confidence = probabilities[0, predicted_digit].item()

    return (predicted_digit, confidence, probability_values)


if __name__ == "__main__":
    main()
