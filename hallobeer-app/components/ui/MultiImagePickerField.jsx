import { AppImagePickerField } from "./AppImagePickerField";

/**
 * 📸 MultiImagePickerField.jsx — Wrapper retrocompatible para Múltiples Fotos
 */
export const MultiImagePickerField = ({
  images = [],
  onImagesChange,
  maxImages = 3,
  allowGallery = true,
  ...restProps
}) => {
  return (
    <AppImagePickerField
      value={images}
      onChange={onImagesChange}
      maxImages={maxImages}
      allowGallery={allowGallery}
      {...restProps}
    />
  );
};
