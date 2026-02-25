import axios from 'axios';
import { Config } from '../config';

axios.defaults.withCredentials = true;

// Add a request interceptor
// axios.interceptors.request.use(
//   config => {
//     // config.withCredentials= true
//     return config
//   }
// )
// Add a response interceptor
axios.interceptors.response.use(
    function(response) {
        // Do something with response data
        if (response.data.data) {
            response.payload = response.data.data;
            return response;
        }
        if (response.data) {
            response.payload = response.data;
            return response;
        }
        return response;
    },
    function(error) {
        // console.log(error);
        if (error.response) {
            error.payload = error.response.data;
            if (error.response.status === 401) {
                // Automatically redirect client to the login page
                window.location.href = `${Config.AUTH_URL}/${Config.HOME_PAGE_PATH}`;
            }
        }
        // Do something with response error
        return Promise.reject(error);
    }
);
export const getHeaderValues = (page: any) => {
    const url = `${Config.NODE_API_ROOT}/${page}/headerValues`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};
export const getPicklist = (name: any) => {
    const url = `${Config.NODE_API_ROOT}/upload/picklist?picklist=${name}`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const grid = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/upload/grid`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

//  HANDLE PATIENT IDs

export const handlePatientIds = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/upload/deidentifyIds`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const getAdditionalRows = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/upload/additionalRows`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const getSubmissions = (submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/grid/${submissionType}`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const getSubmission = (id: any, submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/get/${id}/${submissionType}`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};
export const getSubmissionsSince = (time: any, submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/since/${submissionType}/${time}`;

    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};
export const downloadSubmission = (id: any, submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/download?id=${id}&submissionType=${submissionType}`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const createSubmission = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/create`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const updateSubmission = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/update`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const unsubmitSubmission = (id: any, submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/unsubmit`;
    return axios
        .post(url, { id: id, type: submissionType })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const submitSubmission = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/submit`;
    return axios
        .post(url, {...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const deleteSubmission = (id: any, submissionType: any) => {
    const url = `${Config.NODE_API_ROOT}/submission/delete`;
    return axios
        .post(url, { id: id, type: submissionType })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

//  PROMOTE
export const promoteGrid = () => {
    const url = `${Config.NODE_API_ROOT}/promote/grid`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const loadBankedSamples = (queryType: any, query: any) => {
    const url = `${Config.NODE_API_ROOT}/promote/load`;
    return axios
        .post(url, { queryType, query })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const promote = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/promote/promote`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const dryrun = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/promote/dryrun`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

//  PROMOTE END

//  USER
export const logout = (data?: any) => {
    const url = `${Config.AUTH_URL}/api/auth/logout`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const fetchUser = () => {
    const url = `${Config.AUTH_URL}/api/session/user`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};
//  USER END

// DMP

export const submitDmpSubmission = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/dmp/submit`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const updateDmpStatus = () => {
    const url = `${Config.NODE_API_ROOT}/dmp/updateStatus`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const loadFromDmp = (data: any) => {
    const url = `${Config.NODE_API_ROOT}/dmp/loadFromDmp`;
    return axios
        .post(url, { ...data })
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const importSqlSubmissions = () => {
    const url = `${Config.NODE_API_ROOT}/submission/import`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};

export const updateDmpOriginalCohortId = (serviceId: any) => {
    const url = `${Config.NODE_API_ROOT}/dmp/updateOriginalCohortId?serviceId=${serviceId}`;
    return axios
        .get(url)
        .then((resp) => {
            return resp;
        })
        .catch((error) => {
            throw error;
        })
        .then((resp) => {
            return resp;
        });
};
