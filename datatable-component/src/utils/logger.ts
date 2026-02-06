export const Logger = {
    log: (...args: any[]) => {
        if (import.meta.env.DEV) {
            console.log(...args);
        }
    },
    warn: (...args: any[]) => {
        if (import.meta.env.DEV) {
            console.warn(...args);
        }
    },
    error: (...args: any[]) => {
        if (import.meta.env.DEV) {
            console.error(...args);
        }
    },
    info: (...args: any[]) => {
        if (import.meta.env.DEV) {
            console.info(...args);
        }
    }
};
