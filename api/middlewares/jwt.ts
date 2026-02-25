import jwtInCookie from 'jwt-in-cookie';
import * as apiResponse from '../util/apiResponse';

export function authenticate(req: any, res: any, next: any) {
    try {
        let user = jwtInCookie.validateJwtToken(req);
        user.role = determineRole(user);
        res.user = user;
    } catch (err) {
        return apiResponse.unauthorizedResponse(res, 'Invalid session');
    }
    next();
};

const determineRole = (user: any) => {
    if (user.isLabMember) {
        return 'lab_member';
    }
    if (user.isPM) {
        return 'cmo_pm';
    }
    if (user.isUser) {
        return 'user';
    }
};
