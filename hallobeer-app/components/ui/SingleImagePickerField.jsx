import { AppImagePickerField } from "./AppImagePickerField";

/**
 * 📸 SingleImagePickerField.jsx — Wrapper retrocompatible para Foto Única (Solo Cámara)
 */
export const SingleImagePickerField = (props) => {
  return (
    <AppImagePickerField
      allowGallery={false}
      maxImages={1}
      {...props}
    />
  );
};
