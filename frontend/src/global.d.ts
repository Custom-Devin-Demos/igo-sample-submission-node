// Image file declarations
declare module '*.png' {
    const value: string;
    export default value;
}
declare module '*.jpg' {
    const value: string;
    export default value;
}
declare module '*.svg' {
    const value: string;
    export default value;
}
declare module '*.css';

// Module declarations for packages without type definitions
declare module 'react-localize-redux';
declare module 'redux-devtools';
declare module 'redux-devtools-dock-monitor';
declare module 'redux-devtools-log-monitor';
declare module 'redux-multi';
declare module 'redux-persist';
declare module 'redux-persist/integration/react';
declare module 'redux-persist/lib/storage/session';
declare module '@sweetalert/with-react';
declare module 'sweetalert';
declare module 'sweetalert2-react-content';
declare module 'react-loading-overlay';
declare module 'mui-downshift';
declare module 'didyoumean';
declare module 'file-saver';
declare module 'moxios';
declare module 'react-test-renderer';
declare module 'redux-mock-store';
declare module 'enzyme-adapter-react-16';
declare module '@handsontable/react';
declare module 'handsontable/dist/handsontable.full.css';
declare module 'js-cookie';

// Config module (dynamically copied from env-specific files)
declare module '*/config' {
    export const Config: Record<string, any>;
}
