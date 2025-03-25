export const logError = (error: Error): void => {
    console.error(`[ERROR] ${new Date().toISOString()}: ${error.message}`);
};

export const logInfo = (message: string): void => {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`);
};

export const handleAsyncErrors = (fn: Function) => {
    return (req: any, res: any, next: any) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};