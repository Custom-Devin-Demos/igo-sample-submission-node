/* eslint-disable array-callback-return */
 import React, { Component } from 'react';

import { connect } from 'react-redux';
import { promoteActions } from '../../redux/actions';

import CircularProgress from '@material-ui/core/CircularProgress';
import 'handsontable/dist/handsontable.full.css';

import { swal } from '../../util';

import { PromoteGrid } from '../../components';

class Promote extends Component<any, any> {
    componentDidMount() {
        const { promote, getPromoteGrid } = this.props;
        if (!promote.initialFetched) return getPromoteGrid();
        return;
    }

    promoteSamples = (projectId: any, requestId: any, rows: any) => {
        const { promoteDry } = this.props;
        const bankedSampleIds: any[] = [];
        const { serviceId } = rows[0];
        let materials: any = new Set();
        rows.map((element: any) => {
            bankedSampleIds.push(element.recordId);
            materials.add(element.sampleType);
        });

    materials = [...materials].join('_');
        materials = materials.replace('/', '');

        // if (rows[0].index != '') {
        //     materials += '_DNA Library';
        // }
        return promoteDry(projectId, requestId, serviceId, materials, bankedSampleIds);
    };

    handleLoad = (queryType: any, query: any) => {
        const { loadBankedSamples } = this.props;
        let queryString = query;

        if (!queryString) {
            return swal.alertEmptyLoad(queryType);
        }
        if (queryType === 'serviceId') {
            queryString = query.toLowerCase().includes('igo-') ? query : `IGO-${query}`;
        }
        return loadBankedSamples(queryType, queryString);
    };

    render() {
        const { promote } = this.props;

        return (
            <React.Fragment>
                {promote.initialFetched ? (
                    <PromoteGrid promote={promote} handleLoad={this.handleLoad} promoteSamples={this.promoteSamples} />
                ) : (
                    <CircularProgress color='secondary' size={35} />
                )}
            </React.Fragment>
        );
    }
}

const mapStateToProps = (state: any) => ({
    promote: state.promote,
});

const mapDispatchToProps = {
    ...promoteActions,
};

export default connect(mapStateToProps, mapDispatchToProps)(Promote);
