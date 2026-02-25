/* eslint-disable no-undef */
/* eslint-disable quotes */
/* eslint-disable no-unused-vars */
import React from 'react';
import { Translate } from 'react-localize-redux';

import { FormControl, InputAdornment, Paper, withStyles } from '@material-ui/core';
import { Button, Checkbox, Dropdown, Input } from '../index';
import { guessMatch } from '../../util/helpers';
import { readableRecipesLib as _readableRecipesLib } from '../../util/constants';
const readableRecipesLib: Record<string, any> = _readableRecipesLib;
import { reverseReadableRecipesLib as _reverseReadableRecipesLib } from '../../util/constants';
const reverseReadableRecipesLib: Record<string, any> = _reverseReadableRecipesLib;

class UploadForm extends React.Component<any, any> {
    constructor(props: any) {
        super(props);

        this.state = {
            values: {
                ...this.props.form.selected,
                species :this.props.species.length===1 ? this.props.species[0] :'',
                nucleicAcidTypeToExtract: this.props.form.selected.nucleicAcidTypeToExtract || '', 
            },
            speciesPrepopulated:false,
            formValid: {
                material: true,
                application: true,
                capturePanel: true,
                serviceId: true,
                numberOfSamples: true,
                species: true,
                container: true,
                patientIdType: true,
                patientIdTypeSpecified: true,
                sharedWith: true,
                sequencingReadLength: true,
                nucleicAcidTypeToExtract: true,
            },
           materials:[],
            isLoading:false,
        };
    }


    showGroupingCheckbox = () => {
        return this.state.values.species === 'Mouse' || this.state.values.species === 'Mouse_GeneticallyModified';
    };
    showPatientIdTypeDropdown = () => {
        return this.state.values.species === 'Human';
    };

    showCapturePanelDropdown = () => {
        return this.state.values.application === 'HC_Custom' &&
            this.state.values.material !== 'Pooled Library';
    };
    showNucleicAcidTypesDropdown = () => {
        return this.props.nucleicAcidTypes && this.props.nucleicAcidTypes.length > 0;
    };

    showPatientIdTypeSpecDropdown = () => {
        return (
            this.state.values.species === 'Human' &&
            (this.state.values.patientIdType === 'MSK-Patients (or derived from MSK Patients)' ||
                this.state.values.patientIdType === 'Both MSK-Patients and Non-MSK Patients')
        );
    };
  /*  showReadLengthDropdown = () => {
        // dont show anything until they select application
        if (this.state.values.application.length === 0) return false;

        const isAmpliconSeqApplication = reverseReadableRecipesLib[this.state.values.application] === 'DNA_Amplicon' || reverseReadableRecipesLib[this.state.values.application] === 'User_Amplicon' ;
        const isCDnaLibrary = this.state.values.material === 'DNA/cDNA Library' && reverseReadableRecipesLib[this.state.values.application] !== 'QC_Library';
        const isPooledLibrary = this.state.values.material === 'Pooled Library' && reverseReadableRecipesLib[this.state.values.application] !== 'ST_GeoMx';
        const isDNALibrary = this.state.values.material === 'DNA/cDNA Library' && reverseReadableRecipesLib[this.state.values.application] !== 'QC_Library';
        const readLengthNotNeededApplications = [
            'HC_IMPACT-Heme',
            'QC_DNA',
            'QC_Library',
            'QC_RNA',
            'HC_ACCESS',
            'DNA_SingleCellCNV',
            'User_SingleCellCNV',
            'FA_CLA',
            'FA_Fingerprint',
            'WGS_Shallow',
            'ddPCR',
            'WES_Human',
            'WES_Mouse',
            'QC_Discard',
            'HC_IMPACT',
            'HC_Custom',
            'HC_IMPACT-Mouse',
            'HemePACT_v4'
        ];
        return isAmpliconSeqApplication || isCDnaLibrary || isPooledLibrary || (isDNALibrary && !readLengthNotNeededApplications.includes(reverseReadableRecipesLib[this.state.values.application]));
    */ 


        showReadLengthDropdown = () => {
            // dont show anything until they select application
           return this.props.readLengths&& this.props.readLengths.length>0;
           
        };


    handleDropdownChange = (event: any) => {
        this.setState({
            values: {
                ...this.state.values,
                [event.id]: event.value,
            },
            formValid: { ...this.state.formValid, [event.id]: true },
        });
        this.props.handleInputChange(event.id, event.value);
    };

    handleChange = (event: any) => {
        this.setState({
            values: {
                ...this.state.values,
                [event.target.id]: event.target.value,
            },
            formValid: { ...this.state.formValid, [event.target.id]: true },
        });
        this.props.handleInputChange(event.target.id, event.target.value);
    };

    handleCheckbox = (name: any) => (event: any) => {
        this.setState({
            values: { ...this.state.values, [name]: event.target.checked },
        });
        if (event.target.checked) {
            this.props.handleInputChange(name, event.target.checked);
        } else {
            this.props.handleInputChange(name, event.target.checked);
            this.props.handleInputChange('sharedWith', '');
        }
    };

    handleSubmit = (e: any, handleParentSubmit: any) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.validate()) {
            handleParentSubmit('upload', {
                ...this.state.values,

                serviceId: 'IGO-' + this.state.values.serviceId.toString(),
            });
        }
    };

    validate() {
        let formValid = this.state.formValid;
        let isValidOption;
        let values = this.props.form.selected;
        const qcApplications=['DNA QC','Library QC','RNA QC'];
        const speciesRequired=!qcApplications.includes(values.application);
        for (let value in values) {
            switch (value) {
                case 'serviceId':
                    // if (values.altServiceId) {
                    //     formValid[value] = true;
                    // } else {
                    formValid[value] = (/\d{6}/g.test(values[value]) || /\d{6}_\d{1}/g.test(values[value])) && (values[value].length === 6 || values[value].length === 8);
                    // }
                    break;
                case 'material':
                    // validate whether selected value in dynamic fields is in controlled options
                    // (could fail if user was extremely quick to select
                    // invalid material/app combination)
                    isValidOption = this.props.form.filteredMaterials.some(function(el: any) {
                        return el === values[value];
                    });

                    formValid[value] = isValidOption && values[value].length > 0;
                    break;

                case 'application':
                    isValidOption = this.props.form.filteredApplications.some(function(el: any) {
                        return el === reverseReadableRecipesLib[values[value]];
                    });

                    formValid[value] = isValidOption && values[value].length > 0;
                    break;

                case 'sequencingReadLength':
                    if (!this.showReadLengthDropdown()) {
                        formValid[value] = true;
                        values[value] = '';
                        break;
                    }
                    isValidOption = this.props.form.readLengths.some(function(el: any) {
                        return el === values[value];
                    });

                    formValid[value] = isValidOption && values[value].length > 0;
                    break;
                    case 'nucleicAcidTypeToExtract':
                    if (!this.showNucleicAcidTypesDropdown()) {
                        formValid[value] = true;
                        values[value] = '';
                        break;
                    }
                    isValidOption = this.props.nucleicAcidTypes.some(function(el: any) {
                        return el === values[value];
                    });
                    formValid[value] = isValidOption && values[value].length > 0;
                    break;

                // Investigators need to know the panel they're requesting. Case, underscores and spaces are normalized for matching.
                // The picklist is not public to avoid lab's requesting each other's custom panels without consent.
                case 'capturePanel':
                    if (!this.showCapturePanelDropdown()) {
                        formValid[value] = true;
                        values[value] = '';
                        break;
                    }
                    let findValidOption = guessMatch(values[value], this.props.form.capturePanels);
                    if (findValidOption) isValidOption = true;
                    else isValidOption = false;
                    formValid[value] = isValidOption && values[value].length > 0;
                    if (formValid[value]) values[value] = findValidOption;
                    break;

                case 'container':
                    isValidOption = this.props.form.filteredContainers.some(function(el: any) {
                        return el === values[value];
                    });
                    formValid[value] = isValidOption && values[value].length > 0;
                    break;

                case 'species':
                   if(speciesRequired){
                    isValidOption = this.props.form.filteredSpecies.some(function(el: any) {
                        return el === values[value];
                    });
                    formValid[value] = isValidOption && values[value].length > 0;
                } else{
                    formValid[value]=true;
                }
                    break;

                case 'patientIdType':
                    // only validate if species mandates a format, else value will be disregarded anyway
                    if (this.showPatientIdTypeDropdown()) {
                        isValidOption = this.props.form.patientIdTypes.some(function(el: any) {
                            return el === values[value];
                        });
                        formValid[value] = isValidOption && values[value].length > 0;
                        break;
                    } else {
                        formValid[value] = true;
                        break;
                    }
                case 'patientIdTypeSpecified':
                    // only validate if species mandates a format, else value will be disregarded anyway
                    if (this.showPatientIdTypeSpecDropdown()) {
                        isValidOption = this.props.form.patientIdTypesSpecified.some(function(el: any) {
                            return el === values[value];
                        });
                        formValid[value] = isValidOption && values[value].length > 0;
                        break;
                    } else {
                        formValid[value] = true;
                        break;
                    }

                case 'sharedWith':
                    if (values.isShared) {
                        if (values.sharedWith === '') {
                            formValid[value] = false;
                            break;
                        }
                        var emails = values[value].split(',');
                        var valid = true;
                        // email regex
                        // var regex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                        for (var i = 0; i < emails.length; i++) {
                            if (emails[i] === '' || !emails[i].includes('@mskcc.org')) {
                                valid = false;
                            }
                        }
                        formValid[value] = valid;
                        break;
                    } else {
                        formValid[value] = true;
                        break;
                    }

                case 'numberOfSamples':
                    formValid[value] = values[value] > 0;
                    break;
                default:
                    break;
            }
        }
        this.setState({
            formValid: {
                ...formValid,
            },
        });
        // checked all fields, now check form
        return this.validateForm();
    }

    validateForm() {
        return (
            this.state.formValid.serviceId &&
            this.state.formValid.material &&
            this.state.formValid.application &&
            this.state.formValid.serviceId &&
            this.state.formValid.numberOfSamples &&
            this.state.formValid.species &&
            this.state.formValid.container &&
            this.state.formValid.patientIdType &&
            this.state.formValid.patientIdTypeSpecified &&
            this.state.formValid.capturePanel &&
            this.state.formValid.sharedWith &&
            this.state.formValid.sequencingReadLength && this.state.formValid.nucleicAcidTypeToExtract
        );
    }



    componentDidUpdate(prevProps: any){
        if (prevProps.readLengths !== this.props.readLengths) {
            if (this.props.readLengths && this.props.readLengths.length === 1) {
                // Auto-select the single read length
                console.log("COMPONENT DID UPDATE");
                this.handleDropdownChange({
                    id: 'sequencingReadLength',
                    value: this.props.readLengths[0]
                });
            }  
    }
    if (prevProps.nucleicAcidTypes !== this.props.nucleicAcidTypes) {
        console.log("🔄 UploadForm: nucleicAcidTypes changed from", prevProps.nucleicAcidTypes, "to", this.props.nucleicAcidTypes);
        
        if (this.props.nucleicAcidTypes && this.props.nucleicAcidTypes.length === 1) {
            const selectedValue = this.props.nucleicAcidTypes[0];
            console.log("COMPONENT DID UPDATE - Auto-selecting nucleic acid type:", selectedValue);
            
            // Update local state first
            this.setState({
                values: {
                    ...this.state.values,
                    nucleicAcidTypeToExtract: selectedValue
                },
                formValid: {
                    ...this.state.formValid,
                    nucleicAcidTypeToExtract: true
                }
            }, () => {
                // Then trigger the onChange to update parent/Redux
                this.handleDropdownChange({
                    id: 'nucleicAcidTypeToExtract',
                    value: selectedValue
                });
            });
            
        } else if (this.props.nucleicAcidTypes && this.props.nucleicAcidTypes.length === 0) {
            console.log("COMPONENT DID UPDATE - Clearing nucleic acid type");
            
            this.setState({
                values: {
                    ...this.state.values,
                    nucleicAcidTypeToExtract: ''
                },
                formValid: {
                    ...this.state.formValid,
                    nucleicAcidTypeToExtract: true
                }
            }, () => {
                this.handleDropdownChange({
                    id: 'nucleicAcidTypeToExtract',
                    value: ''
                });
            });
        }
    }

}


    render() {
        const {
            classes,
            form,
            handleSubmit,
            handleApplicationChange,
            handleMaterialChange,
            handleSpeciesChange,
            handleReadLengthChange,
            handleNucleicAcidTypeChange,
            gridIsLoading,
            nothingToChange,
            gridNumberOfSamples,
            submitRowNumberUpdate,
            materials,
            applications,
            nucleicAcidTypes,
            species,
            containers,
            isloading
        } = this.props;
        const { formValid, value} = this.state;



        return (
            <Translate>
                {({ translate }: any) => (
                    <Paper className={classes.container} elevation={1}>
                        <form id='upload-form' className={classes.form} onSubmit={(e) => this.handleSubmit(e, handleSubmit)}>
                            <Dropdown
                                id='material'
                                error={!formValid.material}
                                onSelect={handleMaterialChange}
                                onChange={this.handleDropdownChange}
                                autofocus={true}
                                items={materials.map((option: any) => ({
                                    value: option,
                                    label: option,
                                }))
                                .sort((a: any, b: any) => a.label.localeCompare(b.label)) 
                                }
                              loading={isloading}
                                //loading={form.formIsLoading}
                                dynamic
                                value={{
                                    value: form.selected.material,
                                    label: form.selected.material,
                                }}
                            />

                            <Dropdown
                                id='application'
                                error={!formValid.application}
                                onSelect={handleApplicationChange}
                                onChange={this.handleDropdownChange}
                                items={applications.map((option: any) => ({
                                    value: option,
                                    label: option,
                                }))
                                .sort((a: any, b: any) => a.label.localeCompare(b.label)) // Sort alphabetically by label
                                }
                                loading={form.formIsLoading}
                                dynamic
                                value={{
                                    value: form.selected.application || (applications.length===1 ? applications[0]:" "),
                                    label: readableRecipesLib[form.selected.application] || (applications.length===1 ? applications[0]:" "),
                                }}
                            />
                            {this.showReadLengthDropdown() && (<Dropdown
                                id='sequencingReadLength'
                                error={!formValid.sequencingReadLength}
                                onSelect={handleReadLengthChange}
                                onChange={this.handleDropdownChange}
                                items={this.props.readLengths.map((option: any) => ({
                                    value: option,
                                    label: option,
                                }))
                                .sort((a: any, b: any) => a.label.localeCompare(b.label)) 
                                }
                                loading={form.formIsLoading}
                                dynamic
                                value={{
                                    value: form.selected.sequencingReadLength,
                                    label: form.selected.sequencingReadLength,
                                }}
                            />)}
                                    {this.showNucleicAcidTypesDropdown() && (
                                    <Dropdown
                                        key={`nucleic-${form.selected.nucleicAcidTypeToExtract || this.state.values.nucleicAcidTypeToExtract || 'empty'}`}
                                        id='nucleicAcidTypeToExtract'
                                        error={!formValid.nucleicAcidTypeToExtract}
                                        onSelect={handleNucleicAcidTypeChange}
                                        onChange={this.handleDropdownChange}
                                        items={nucleicAcidTypes.map((option: any) => ({
                                            value: option,
                                            label: option,
                                        })).sort((a: any, b: any) => a.label.localeCompare(b.label))}
                                        loading={form.formIsLoading}
                                        dynamic
                                        value={{
                                            // Use Redux state first, then local state as fallback
                                            value: form.selected.nucleicAcidTypeToExtract || this.state.values.nucleicAcidTypeToExtract || '',
                                            label: form.selected.nucleicAcidTypeToExtract || this.state.values.nucleicAcidTypeToExtract || '',
                                        }}
                                        disabled={nucleicAcidTypes.length === 1}
                                    />
                                )}

                            {this.showCapturePanelDropdown() && (
                                <Input
                                    id='capturePanel'
                                    type='text'
                                    error={!formValid.capturePanel}
                                    onChange={this.handleChange}
                                    inputProps={{
                                        inputProps: { min: 0 },
                                    }}
                                    value={form.selected.capturePanel}
                                />
                                // <Dropdown
                                //     id='capturePanel'
                                //     error={!formValid.capturePanel}
                                //     onChange={this.handleDropdownChange}
                                //     items={form.capturePanels.map((option) => ({
                                //         value: option,
                                //         label: option,
                                //     }))}
                                //     value={{
                                //         value: form.selected.capturePanel,
                                //         label: form.selected.capturePanel,
                                //     }}
                                // />
                            )}
                            <FormControl component='fieldset'>
                                {species && species.length>0 && 
                                 (<Dropdown
                                    id='species'
                                    error={!formValid.species}
                                    onSelect={handleSpeciesChange}
                                    onChange={this.handleDropdownChange}
                                    dynamic
                                    loading={form.formIsLoading}
                                    items={species.map((option: any) => ({
                                    value: option ,
                                    label: option,
                                    }))
                                .sort((a: any, b: any) => a.label.localeCompare(b.label)) 
                                }
                                    value={{

                                        value: form.selected.species ,
                                        label: form.selected.species ,  
                                    }}
                                    disabled={species.length ===1}
                                />
                                )}
                                {this.showGroupingCheckbox() && (
                                    <Checkbox
                                        id='groupingCheckbox'
                                        checked={form.selected.groupingChecked}
                                        onChange={(e: any) => this.handleCheckbox('groupingChecked')}
                                    />
                                )}
                            </FormControl>

                            {this.showPatientIdTypeDropdown() && (
                                <Dropdown
                                    id='patientIdType'
                                    error={!formValid.patientIdType}
                                    onChange={this.handleDropdownChange}
                                    items={form.patientIdTypes.map((option: any) => ({
                                        value: option,
                                        label: option,
                                    }))}
                                    value={{
                                        value: form.selected.patientIdType,
                                        label: form.selected.patientIdType,
                                    }}
                                />
                            )}
                            {this.showPatientIdTypeSpecDropdown() && (
                                <Dropdown
                                    id='patientIdTypeSpecified'
                                    error={!formValid.patientIdTypeSpecified}
                                    onChange={this.handleDropdownChange}
                                    items={form.patientIdTypesSpecified.map((option: any) => ({
                                        value: option,
                                        label: option,
                                    }))}
                                    value={{
                                        value: form.selected.patientIdTypeSpecified,
                                        label: form.selected.patientIdTypeSpecified,
                                    }}
                                />
                            )}

                            <Dropdown
                                id='container'
                                error={!formValid.container}
                                onChange={this.handleDropdownChange}
                                items={containers.map((option: any) => ({
                                    value: option,
                                    label: option,
                                }))
                                .sort((a: any, b: any) => a.label.localeCompare(b.label)) 
                                }
                                loading={form.formIsLoading}
                                value={{
                                    value: form.selected.container,
                                    label: form.selected.container,
                                }}
                            />

                            <Input
                                id='numberOfSamples'
                                error={!formValid.numberOfSamples}
                                onChange={this.handleChange}
                                inputProps={{
                                    inputProps: { min: 0 },
                                }}
                                value={form.selected.numberOfSamples}
                            />
                            <FormControl component='fieldset'>
                                <Input
                                    id='serviceId'
                                    value={form.selected.serviceId}
                                    error={!formValid.serviceId}
                                    type='text'
                                    onChange={this.handleChange}
                                    inputProps={{
                                        // disabled: form.selected.altServiceId,
                                        startAdornment: <InputAdornment position='start'>IGO-</InputAdornment>,
                                    }}
                                />
                                {/* {!form.selected.application.includes('COVID') && (
                                    <Checkbox id='altServiceId' checked={form.selected.altServiceId} onChange={this.handleServiceIdCheck} />
                                )} */}
                            </FormControl>

                            <FormControl component='fieldset' className={classes.lastItem}>
                                <Checkbox
                                    id='isShared'
                                    checked={form.selected.isShared || false}
                                    onChange={(e: any) => this.handleCheckbox('isShared')}
                                />
                                {form.selected.isShared && (
                                    <Input
                                        id='sharedWith'
                                        value={form.selected.sharedWith}
                                        error={!formValid.sharedWith}
                                        type='text'
                                        onChange={this.handleChange}
                                    />
                                )}
                            </FormControl>
                        </form>
                        <div>
                            {form.selected.numberOfSamples !== gridNumberOfSamples && gridNumberOfSamples > 0 && (
                                <Button
                                    color='secondary'
                                    id='updateNumberOfRows'
                                    onClick={submitRowNumberUpdate}
                                    isLoading={false}
                                    nothingToSubmit={false}
                                />
                            )}

                            <Button
                                color='primary'
                                id='formSubmit'
                                formId='upload-form'
                                // isLoading={gridIsLoading}
                                nothingToSubmit={nothingToChange}
                            />
                            <Button
                                color='secondary'
                                id='formClear'
                                onClick={this.props.handleClear}
                                isLoading={false}
                                nothingToSubmit={false}
                            />
                        </div>
                    </Paper>
                )}
            </Translate>
        );
    }
}

(UploadForm as any).defaultProps = {
    form: {
        initialFetched: false,
        allContainers: [{ id: 'test', value: 'test' }],
        allApplications: [{ id: 'test', value: 'test' }],
        allMaterials: [{ id: 'test', value: 'test' }],
        allPatientIdFormats: [{ id: 'test', value: 'test' }],
        filteredApplications: [{ id: 'test', value: 'test' }],
        filteredSpecies: [{ id: 'test', value: 'test' }],
        filteredMaterials: [{ id: 'test', value: 'test' }],
        formIsLoading: false,
        filteredContainers: [
            { id: 'Plates', value: 'Plates' },
            { id: 'Micronic Barcoded Tubes', value: 'Micronic Barcoded Tubes' },
        ],

        allSpecies: [{ id: 'test', value: 'test' }],
        readLengths: [{ id: 'test', value: 'test' }],
        selected: {
            application: '',
            material: '',
            serviceId: '',
            numberOfSamples: '',
            species: '',
            container: '',
            patientIdType: '',
            groupingChecked: false,
            sequencingReadLength: '',
            // altServiceId: false,
        },

        handleSubmit: () => {},
        handleApplicationChange: () => {},
        handleMaterialChange: () => {},
        handleSpeciesChange: () => {},
        gridIsLoading: () => {},
        nothingToChange: () => {},
    },
};

const styles = (theme: any) => ({
    container: {
        // backgroundColor: "rgba(143, 199, 232, .1)",
        gridArea: 'form',
        display: 'grid',
        justifyItems: 'center',
        width: '80%',
        maxWidth: '1700px',
        margin: '2em auto',
        padding: '1em',
        marginBottom: '4em',
    },
    form: {
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },

    lastItem: {
        // flexBasis: '100%',
        marginTop: '2em',
        width: 310,
    },

    dense: {
        marginTop: 19,
    },
    menu: {
        width: 200,
    },

    buttonProgress: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -12,
        marginLeft: -12,
    },
    nothingToChange: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginTop: -53,
        marginLeft: -65,
    },
});

export default withStyles(styles as any)(UploadForm);
