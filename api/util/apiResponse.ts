import { loggers } from 'winston';

const logger = loggers.get('logger');

export function successResponse(res: any, msg: string) {
    var data = {
        status: 1,
        message: msg,
    };
    
    res.status(200).json(data);
};

export function successResponseWithData(res: any, msg: string, data: any) {
    let user = res.user || {};
    var resData = {
        status: 1,
        message: msg,
        data: {
            ...data,
            user: user,
        },
    };
    res.status(200).json(resData);
};

export function errorResponse(res: any, msg: string) {
    var data = {
        status: 0,
        message: 'Warning: ' + msg,
    };
    console.log(msg);
    

    res.status(500).json(data);
};

export function notFoundResponse(res: any, msg: string) {
    var data = {
        status: 0,
        message: msg,
    };
    logger.log('error', msg);
    // console.log(data);
    res.status(404).json(data);
};

export function validationErrorWithData(res: any, msg: string, data: any) {
    var resData = {
        status: 0,
        message: msg,
        data: data,
    };
    logger.log('error', msg + data);
    res.status(400).json(resData);
};

export function unauthorizedResponse(res: any, msg: string) {
    var data = {
        status: 0,
        message: msg,
    };

    res.status(401).json(data);
};
