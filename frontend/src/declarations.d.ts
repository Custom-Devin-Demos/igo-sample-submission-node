// Augment AxiosResponse to include custom 'payload' property added by interceptor
import 'axios';
declare module 'axios' {
    export interface AxiosResponse<T = any> {
        payload: any;
    }
}
