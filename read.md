# MNIST CNN Classifier

This project is a full-stack handwritten digit classifier built with a Python FastAPI backend and a React/Next.js frontend. It lets you either upload a digit image or draw one on a canvas, then sends the image to a convolutional neural network model for prediction.

## What it does

- Accepts uploaded PNG or JPEG images of handwritten digits
- Lets you draw a digit directly in the browser
- Sends the image to a backend prediction API
- Returns the predicted digit, confidence score, and probability distribution
- Shows a responsive UI with shared upload/draw controls

## Project structure

- `backend/` - FastAPI app, model loading, preprocessing, inference, and response schemas
- `frontend/` - Next.js app with the digit uploader, drawing canvas, classifier container, and prediction result UI
- `notebooks/` - MNIST training and experimentation notebook
- `Docs/` - Notes and supporting documentation

## Frontend overview

The frontend is centered around a shared classifier container that switches between two input modes:

- Upload mode: users pick an image file
- Draw mode: users sketch a digit on a canvas

The main UI pieces are:

- `DigitClassifier` - owns page layout, mode switching, loading state, errors, and prediction result
- `ImageUploader` - handles file selection and preview
- `DigitCanvas` - handles pointer drawing, canvas clearing, and PNG export
- `PredictionResult` - displays the model output

## Backend overview

The backend is responsible for:

- Loading the trained CNN model
- Normalizing and preprocessing uploaded images
- Running inference
- Returning a JSON response with the predicted digit and probabilities

## Typical flow

1. The user selects upload mode or draw mode.
2. The frontend collects either a file or a canvas export.
3. The image is sent to the backend prediction endpoint.
4. The backend preprocesses the image and runs the CNN.
5. The prediction result is returned to the frontend.
6. The UI shows the predicted digit, confidence, and class probabilities.

## Local setup

### Backend

1. Create and activate a Python virtual environment.
2. Install dependencies from `backend/requirements.txt`.
3. Start the FastAPI server.

Example:

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

1. Install dependencies in the `frontend/` folder.
2. Set the backend API URL in your environment variables.
3. Start the Next.js development server.

Example:

```bash
cd frontend
npm install
npm run dev
```

## Environment variables

The frontend expects the backend API URL to be available as:

- `NEXT_PUBLIC_API_URL`

## Model file

The trained model is stored in the backend at:

- `backend/models/simple_cnn_mnist.pth`

## Notes

- The app is designed for handwritten digits `0` through `9`.
- The drawing canvas exports a PNG blob so the backend can reuse the same prediction path for both upload and draw modes.
- The UI is styled to keep upload and draw modes inside one shared page layout.

## Future improvements

- Add tests for upload and draw flows
- Add clearer backend error messages in the UI
- Improve mobile drawing feedback and gestures
- Add example input images for quick demos
