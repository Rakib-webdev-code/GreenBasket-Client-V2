import { apiRequest } from "@/lib/api-client";

interface AvatarUploadResult {
  photoURL: string;
  publicId: string;
}

export async function uploadAvatar(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Only JPG, PNG and WebP images are supported.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be 5 MB or smaller.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const result = await apiRequest<AvatarUploadResult>(
    "uploads/avatar",
    {
      method: "POST",
      body: formData,
    },
  );

  return result.data.photoURL;
}