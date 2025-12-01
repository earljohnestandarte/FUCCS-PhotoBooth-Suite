import { useRef, useState, useCallback } from 'react';
import GIF from 'gif.js';

interface UseGifRecorderReturn {
    startRecording: (videoElement: HTMLVideoElement, width: number, height: number) => void;
    stopRecording: () => Promise<Blob | null>;
    abortRecording: () => void;
    isRecording: boolean;
    isProcessing: boolean;
    progress: number;
}

export const useGifRecorder = (): UseGifRecorderReturn => {
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);

    const gifRef = useRef<GIF | null>(null);
    const frameIntervalRef = useRef<number | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const watermarkImgRef = useRef<HTMLImageElement | null>(null);

    const startRecording = useCallback((videoElement: HTMLVideoElement, width: number, height: number) => {
        if (isRecording) return;

        // Scale down (50%)
        const scale = 0.5;
        const scaledWidth = Math.floor(width * scale);
        const scaledHeight = Math.floor(height * scale);

        // Initialize GIF
        gifRef.current = new GIF({
            workers: 2,
            quality: 20,
            width: scaledWidth,
            height: scaledHeight,
            workerScript: '/gif.worker.js',
            repeat: 0,
        });

        // Load SVG watermark
        if (!watermarkImgRef.current) {
            const svg = new Image();
            svg.src = "/kasadyaan-2025-animated.svg"; // <-- PUT YOUR SVG HERE
            svg.crossOrigin = "anonymous";
            watermarkImgRef.current = svg;
        }

        // Setup canvas
        if (!canvasRef.current) {
            canvasRef.current = document.createElement('canvas');
        }
        canvasRef.current.width = scaledWidth;
        canvasRef.current.height = scaledHeight;

        const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });

        setIsRecording(true);
        setProgress(0);

        // Capture frames
        const captureFrame = () => {
            if (!ctx || !gifRef.current) return;

            // Draw video frame
            ctx.drawImage(videoElement, 0, 0, scaledWidth, scaledHeight);

            // --- SVG LOGO WATERMARK ---
            const wm = watermarkImgRef.current;
            if (wm && wm.complete) {
                const padding = 20;
            
                // Keep your desired width (this controls the size)
                const targetWidth = 80;  // ← adjust this only
                const aspectRatio = wm.naturalWidth / wm.naturalHeight;
            
                // Auto compute correct height (prevents tall/squished look)
                const targetHeight = targetWidth / aspectRatio;
            
                const x = scaledWidth - targetWidth - padding;
                const y = scaledHeight - targetHeight - padding;
            
                ctx.globalAlpha = 0.55;
                ctx.drawImage(wm, x, y, targetWidth, targetHeight);
                ctx.globalAlpha = 1.0;
            }
            
            
            // --------------------------

            gifRef.current.addFrame(ctx, { copy: true, delay: 250 });
        };

        frameIntervalRef.current = window.setInterval(captureFrame, 250);

        gifRef.current.on('progress', (p) => setProgress(Math.round(p * 100)));
    }, [isRecording]);

    const stopRecording = useCallback((): Promise<Blob | null> => {
        return new Promise((resolve) => {
            if (!isRecording || !gifRef.current) {
                resolve(null);
                return;
            }

            if (frameIntervalRef.current) {
                clearInterval(frameIntervalRef.current);
                frameIntervalRef.current = null;
            }

            setIsRecording(false);
            setIsProcessing(true);

            gifRef.current.on('finished', (blob) => {
                setIsProcessing(false);
                resolve(blob);
                gifRef.current = null;
            });

            gifRef.current.on('abort', () => {
                setIsProcessing(false);
                resolve(null);
            });

            gifRef.current.render();
        });
    }, [isRecording]);

    const abortRecording = useCallback(() => {
        if (frameIntervalRef.current) {
            clearInterval(frameIntervalRef.current);
            frameIntervalRef.current = null;
        }
        setIsRecording(false);
        setIsProcessing(false);
        setProgress(0);
        gifRef.current = null;
    }, []);

    return {
        startRecording,
        stopRecording,
        abortRecording,
        isRecording,
        isProcessing,
        progress,
    };
};
