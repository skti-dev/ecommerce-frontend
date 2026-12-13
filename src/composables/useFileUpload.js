import { ref } from 'vue';
import { API_URL } from '@/constants/variables';

export function useFileUpload() {
  const isUploading = ref(false);
  const uploadError = ref(null);

  const uploadFile = async (file) => {
    isUploading.value = true;
    uploadError.value = null;

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/images/upload`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();
      return data;
    } catch (error) {
      uploadError.value = error;
      return error;
    } finally {
      isUploading.value = false;
    }
  };

  const deleteFile = (filename) => {
    if (!filename) return;
    return fetch(`${API_URL}/images/delete/${filename}`, {
      method: 'DELETE',
      credentials: 'include',
    });
  };

  const getUrl = (path) => `${import.meta.env.VITE_GALLERY_ENDPOINT}/${path}`;

  return {
    isUploading,
    uploadError,
    uploadFile,
    deleteFile,
    getUrl,
  };
}
