export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new ApiError(
      (data.error as string) || `Request failed with status ${res.status}`,
      res.status
    );
  }

  return data as T;
}

export function uploadMediaWithProgress(
  file: File,
  projectId: string,
  onProgress: (percent: number) => void
): { promise: Promise<{ asset: any; thumbnailUrl: string | null }>; abort: () => void } {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<{ asset: any; thumbnailUrl: string | null }>((resolve, reject) => {
    const formData = new FormData();
    formData.append('projectId', projectId);
    formData.append('file', file);

    xhr.open('POST', '/api/media/upload', true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new ApiError(data.error || 'Upload failed', xhr.status));
        }
      } catch {
        reject(new ApiError('Upload failed', xhr.status || 500));
      }
    };

    xhr.onerror = () => reject(new ApiError('Network error during upload', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled', 0));
    xhr.send(formData);
  });

  return {
    promise,
    abort: () => xhr.abort(),
  };
}

export function uploadOrderFilesWithProgress(
  orderId: string,
  files: File[],
  onProgress: (percent: number) => void
): { promise: Promise<{ files: any[] }>; abort: () => void } {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<{ files: any[] }>((resolve, reject) => {
    const formData = new FormData();
    for (const f of files) {
      formData.append('files', f);
    }

    xhr.open('POST', `/api/orders/${orderId}/upload`, true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new ApiError(data.error || 'Upload failed', xhr.status));
        }
      } catch {
        reject(new ApiError('Upload failed', xhr.status || 500));
      }
    };

    xhr.onerror = () => reject(new ApiError('Network error during upload', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled', 0));
    xhr.send(formData);
  });

  return {
    promise,
    abort: () => xhr.abort(),
  };
}

export function uploadSampleWorkWithProgress(
  title: string,
  category: string,
  description: string,
  videoFile: File,
  onProgress: (percent: number) => void
): { promise: Promise<{ work: any }>; abort: () => void } {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<{ work: any }>((resolve, reject) => {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('description', description);
    formData.append('video', videoFile);

    xhr.open('POST', '/api/admin/works', true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new ApiError(data.error || 'Upload failed', xhr.status));
        }
      } catch {
        reject(new ApiError('Upload failed', xhr.status || 500));
      }
    };

    xhr.onerror = () => reject(new ApiError('Network error during upload', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled', 0));
    xhr.send(formData);
  });

  return {
    promise,
    abort: () => xhr.abort(),
  };
}
