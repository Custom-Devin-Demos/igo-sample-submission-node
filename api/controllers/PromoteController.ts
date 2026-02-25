import * as apiResponse from '../util/apiResponse';
import { body, validationResult } from 'express-validator';
import * as services from '../services/services';
import * as util from '../util/helpers';
import CacheService from '../util/cache';
const ttl = 60 * 60 * 1; // cache for 1 Hour
const cache = new CacheService(ttl);

export const grid = [
    function (req: any, res: any) {
        let columnsPromise = cache.get('ReceiptPromote+Ordering-Picklist', () => services.getPicklist('ReceiptPromote+Ordering'));
        Promise.all([columnsPromise]).then((results: any[]) => {
            if (results.some((x) => x.length === 0)) {
                return apiResponse.errorResponse(res, 'Could not retrieve promote grid.');
            }
            let [columnsResult] = results;
            let gridPromise = cache.get('Promote-Grid', () => util.generatePromoteGrid(columnsResult));

            Promise.all([gridPromise])
                .then((results: any[]) => {
                    if (results.some((x) => x.length === 0)) {
                        return apiResponse.errorResponse(res, 'Could not retrieve promote grid.');
                    }
                    let [gridResult] = results;
                    return apiResponse.successResponseWithData(res, 'Operation success', gridResult);
                })
                .catch((reasons) => {
                    return apiResponse.errorResponse(res, reasons);
                });
        });
    },
];

export const load = [
    body('queryType')
        .isString()
        .trim()
        .withMessage('queryType must be specified and one of the following: investigator, serviceId, userId or project.'),
    body('query').isString().trim().withMessage('query must be specified.'),
    function (req: any, res: any) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return apiResponse.validationErrorWithData(res, 'Validation error.', errors.array());
        } else {
            let queryType = req.body.queryType;
            let query = req.body.query;

            let samplesPromise = util.loadBankedSamples(queryType, query);
            Promise.all([samplesPromise]).then((results: any[]) => {
                if (!results || results.some((x) => x.length === 0)) {
                    return apiResponse.errorResponse(res, `Could not find samples for ${queryType} = ${query}.`);
                }
                let [samples] = results;
                let responseObject = {
                    samples,
                };

                return apiResponse.successResponseWithData(res, 'Operation success', responseObject);
            });
        }
    },
];
/**
 * Submits to LIMS Banked Samples
 *
 * @returns {Object}
 */
export const promote = [
    body('requestId').optional().isString().withMessage('RequestId must be String.'),
    body('projectId').optional().isString().withMessage('ProjectId must be String.'),
    body('serviceId').optional().isString().withMessage('ServiceId must be String.'),
    body('materials').isString().withMessage('materials must be String.'),
    body('dryrun').isBoolean().withMessage('dryrun must be Boolean.'),
    body('transactionId').isInt().withMessage('transactionId must be Int.'),
    body('bankedSampleIds').isArray().isLength({ min: 1 }).trim().withMessage('bankedSampleId must be array of recordIds.'),
    function (req: any, res: any) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return apiResponse.validationErrorWithData(res, 'Validation error.', errors.array());
        }
        let transactionId = req.body.transactionId;
        let requestId = req.body.requestId;
        let projectId = req.body.projectId;
        let serviceId = req.body.serviceId;
        let materials = req.body.materials;
        let bankedSampleIds = req.body.bankedSampleIds;
        let dryrun = req.body.dryrun;
        let promotePromise = util.promote(
            transactionId,
            requestId,
            projectId,
            serviceId,
            materials,
            bankedSampleIds,
            res.user.username,
            dryrun
        );
        promotePromise
            .then((result) => {
                let promoteResult;
                if (dryrun) {
                    promoteResult = result;
                    return apiResponse.successResponse(res, String(promoteResult));
                } else {
                    promoteResult = result;
                    return apiResponse.successResponse(res, String(promoteResult));
                }
            })
            .catch(function (err: any) {
                return apiResponse.errorResponse(res, String(err));
            });
    },
];
