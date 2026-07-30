from pathlib import Path

import numpy as np
import torch
from PIL import Image, ImageOps


def preprocess_image(image_path: Path) -> torch.Tensor:
    if not image_path.exists():
        raise FileNotFoundError(f"image file missing: {image_path}")

    with Image.open(image_path) as img:
        image_tensor = preprocess_pil_image(img)

    return image_tensor


def preprocess_pil_image(image: Image.Image) -> torch.Tensor:

    grayscaled_image = image.convert("L")

    grayscale_array = np.array(grayscaled_image)

    top_row = grayscale_array[0, :]
    bottom_row = grayscale_array[-1, :]
    right_edge = grayscale_array[:, -1]
    left_edge = grayscale_array[:, 0]

    concat_edges = np.concatenate((top_row, bottom_row, left_edge, right_edge))
    background_brightness = concat_edges.mean()

    if background_brightness > 127:
        polarity_corrected_image = ImageOps.invert(grayscaled_image)
    else:
        polarity_corrected_image = grayscaled_image

    contrasted_image = ImageOps.autocontrast(polarity_corrected_image)
    threshold = 30
    lookup_table = [255 if pixel > threshold else 0 for pixel in range(256)]

    mask = contrasted_image.point(lookup_table)
    bbox = mask.getbbox()

    if bbox is None:
        raise ValueError("No visible digit detected")

    cropped_image = contrasted_image.crop(bbox)
    resized_size = (20, 20)
    resized_image = ImageOps.contain(
        image=cropped_image, size=resized_size, method=Image.Resampling.LANCZOS
    )

    centered_image = Image.new("L", (28, 28))
    left = (28 - resized_image.width) // 2
    top = (28 - resized_image.height) // 2

    centered_image.paste(resized_image, (left, top))

    image_array = np.asarray(centered_image, dtype=np.float32) / 255.0

    image_tensor = torch.from_numpy(image_array)
    image_tensor = image_tensor.unsqueeze(0).unsqueeze(0)

    return image_tensor
