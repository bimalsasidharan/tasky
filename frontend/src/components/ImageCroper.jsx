import React, { useState } from "react";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

const ImageCropper = () => {
  const [image, setImage] = useState(null);
  const [crop, setCrop] = useState({ unit: "%", width: 100, height: 130 });
  const [croppedImageUrl, setCroppedImageUrl] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (crop) => {
    if (image && crop.width && crop.height) {
      const canvas = document.createElement("canvas");
      const imageElement = document.createElement("img");
      imageElement.src = image;
      imageElement.onload = () => {
        const ctx = canvas.getContext("2d");
        canvas.width = crop.width;
        canvas.height = crop.height;
        ctx.drawImage(
          imageElement,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          0,
          0,
          crop.width,
          crop.height
        );
        const croppedImage = canvas.toDataURL("image/jpeg");
        setCroppedImageUrl(croppedImage); // Save the cropped image URL
      };
    }
  };

  return (
    <div>
      <h1>Image Cropper</h1>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {image && (
        <div>
          <ReactCrop
            src={image}
            crop={crop}
            onChange={(newCrop) => setCrop(newCrop)}
            onComplete={handleCropComplete}
          />
          <div>
            {croppedImageUrl && (
              <div>
                <h2>Cropped Image</h2>
                <img alt="Cropped" src={croppedImageUrl} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageCropper;
