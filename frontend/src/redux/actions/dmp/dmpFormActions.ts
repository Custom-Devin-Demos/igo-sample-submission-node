/* eslint-disable no-unused-vars */
//TODO ERROR HANDLING
import axios from 'axios';
import { Config } from '../../../config';
import { services } from '../../../util/index';
export const REQUEST_DMP_HEADER = 'REQUEST_DMP_HEADER';

export const DMP_HEADER_SUCCESS = 'DMP_HEADER_SUCCESS';

export const DMP_HEADER_FAIL = 'DMP_HEADER_FAIL';
export const DMP_HEADER_RETRIEVED = 'DMP_HEADER_RETRIEVED';

export function dmpGetInitialState() {
    return (dispatch: any, getState: any) => {
        if (getState().dmp.form.initialFetched) return dispatch({ type: DMP_HEADER_RETRIEVED });
        else {
            dispatch({ type: REQUEST_DMP_HEADER });
            return services
                .getHeaderValues('dmp')
                .then((response) => {
                    dispatch({
                        type: DMP_HEADER_SUCCESS,
                        materials: response.payload.materials,
                        applications: response.payload.applications,
                        capturePanels: response.payload.capturePanels,
                        user: response.payload.user,
                    });
                    return response;
                })
                .catch((error) =>
                    dispatch({
                        type: DMP_HEADER_FAIL,
                        error: error,
                    })
                );
        }
    };
}

export const DMP_SELECT = 'DMP_SELECT';

export function dmpSelect(id: any, value: any, showMessage?: any) {
    return (dispatch: any) => {
        if (id === 'serviceId') {
            if (showMessage) {
                return dispatch({
                    type: DMP_SELECT,
                    payload: { id: id, value: value },
                    message: 'Service ID updated. Please generate table again.',
                });
            }
            return dispatch({
                type: DMP_SELECT,
                payload: { id: id, value: value },
            });
            
        }

        if (id === 'application' && value === 'WES_Human') {
            return dispatch({
                type: DMP_SELECT,
                payload: { id: id, value: value },
                // message: 'Library message TBD.',
            });
        }
        if (id === 'material' && value === 'DNA') {
            return dispatch({
                type: DMP_SELECT,
                payload: { id: id, value: value },
                message:
                    'Please note that when requesting samples for transfer, the standard process is to first request sequenced libraries; gDNA can be requested after libraries are confirmed as depleted in the DMP.',
            });
        }
        // this is not working
        if (id === 'number_of_samples') {
            if (value > 199) {
                return dispatch({
                    type: DMP_SELECT,
                    payload: { id: id, value: value },
                    message:
                        'A sample set this large might lead to performance issues. We recommend keeping it below 200 and submitting mutliple requests if necessary.',
                });
            }
        } else {
            return dispatch({ type: DMP_SELECT, payload: { id: id, value: value } });
        }
    };
}

export const DMP_CLEAR = 'DMP_CLEAR';

export function dmpClear(id: any) {
    return (dispatch: any) => {
        if (id === 'application') {
            dispatch({ type: DMP_CLEAR, payload: { id: 'capturePanel' } });
        }
        return dispatch({ type: DMP_CLEAR, payload: { id: id } });
    };
}
export const DMP_CLEAR_FORM = 'DMP_CLEAR_FORM';
export function dmpClearForm() {
    return (dispatch: any) => {
        dispatch({ type: DMP_CLEAR_FORM });
        dispatch(dmpGetInitialState()).then(() => {
            window.location.reload();
        });
    };
}

export const DMP_CLEARED = 'DMP_CLEARED';
// timeout for CLEARED to show user loading animation to indicate change
export const cleared = () => {
    return (dispatch: any) => {
        return setTimeout(() => {
            dispatch({ type: DMP_CLEARED });
        }, 500);
    };
};

export const dmpCheckForChange = (field: any, value: any) => {
    return (dispatch: any, getState: any) => {
        if (getState().dmp.grid.form[field] && getState().dmp.grid.form[field] !== value) {
            dispatch({
                type: 'MESSAGE',
                message: 'Make sure to re-generate your table to persist this change.',
            });
        }
    };
};

// Constants referenced by reducers
export const REQUEST_MATERIALS_AND_APPLICATIONS = 'REQUEST_MATERIALS_AND_APPLICATIONS';
export const REQUEST_PICKLIST = 'REQUEST_PICKLIST';
export const RECEIVE_PICKLIST_SUCCESS = 'RECEIVE_PICKLIST_SUCCESS';
export const RECEIVE_PICKLIST_FAIL = 'RECEIVE_PICKLIST_FAIL';
export const REQUEST_COLUMNS = 'REQUEST_COLUMNS';
export const RECEIVE_COLUMNS_SUCCESS = 'RECEIVE_COLUMNS_SUCCESS';
export const RECEIVE_COLUMNS_FAIL = 'RECEIVE_COLUMNS_FAIL';
export const CLEARED = 'CLEARED';
