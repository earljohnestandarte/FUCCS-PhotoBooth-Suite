declare module 'gif.js' {
    interface GIFOptions {
        workers?: number;
        quality?: number;
        width?: number;
        height?: number;
        workerScript?: string;
        background?: string;
        transparent?: string | null;
        dither?: boolean | string;
        debug?: boolean;
        repeat?: number; // -1 for no repeat, 0 for loop
    }

    interface AddFrameOptions {
        delay?: number;
        copy?: boolean;
        dispose?: number; // -1, 0, 1, 2, 3
    }

    class GIF {
        constructor(options?: GIFOptions);
        addFrame(image: HTMLImageElement | HTMLCanvasElement | CanvasRenderingContext2D | ImageData, options?: AddFrameOptions): void;
        on(event: 'finished', callback: (blob: Blob, data: Uint8Array) => void): void;
        on(event: 'progress', callback: (percent: number) => void): void;
        on(event: 'start' | 'abort', callback: () => void): void;
        render(): void;
        abort(): void;
        running: boolean;
    }

    export default GIF;
}
