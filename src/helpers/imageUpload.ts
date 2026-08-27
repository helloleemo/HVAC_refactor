const DEFAULT_MAX_SIZE_BYTES = 10 * 1024 * 1024;
const DEFAULT_MAX_WIDTH_OR_HEIGHT = 1920;
const DEFAULT_WEBP_QUALITY = 0.82;

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);

const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
                return;
            }

            reject(new Error("無法讀取圖片內容"));
        };

        reader.onerror = () => {
            reject(new Error("讀取圖片失敗，請再試一次"));
        };

        reader.readAsDataURL(file);
    });
};

const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("載入圖片失敗，請更換檔案"));
        image.src = src;
    });
};

const calculateSize = (width: number, height: number, maxLength: number) => {
    if (width <= maxLength && height <= maxLength) {
        return { width, height };
    }

    const ratio = width / height;

    if (ratio >= 1) {
        return { width: maxLength, height: Math.round(maxLength / ratio) };
    }

    return { width: Math.round(maxLength * ratio), height: maxLength };
};

export const compressImageFileToWebpBase64 = async (
    file: File,
    options?: {
        maxSizeBytes?: number;
        maxWidthOrHeight?: number;
        quality?: number;
    },
): Promise<string> => {
    const maxSizeBytes = options?.maxSizeBytes ?? DEFAULT_MAX_SIZE_BYTES;
    const maxWidthOrHeight = options?.maxWidthOrHeight ?? DEFAULT_MAX_WIDTH_OR_HEIGHT;
    const quality = options?.quality ?? DEFAULT_WEBP_QUALITY;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        throw new Error("僅支援 JPG、JPEG、PNG、WEBP 格式");
    }

    if (file.size > maxSizeBytes) {
        throw new Error("檔案大小不可超過 10MB");
    }

    const source = await readFileAsDataUrl(file);
    const image = await loadImage(source);
    const targetSize = calculateSize(image.naturalWidth, image.naturalHeight, maxWidthOrHeight);
    const canvas = document.createElement("canvas");
    canvas.width = targetSize.width;
    canvas.height = targetSize.height;

    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("無法處理圖片，請再試一次");
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/webp", quality);
};
