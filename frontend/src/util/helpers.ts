/* eslint-disable no-unused-vars */
/* eslint-disable array-callback-return */
import { Config as _Config } from '../config';
const Config = _Config as any;
import didYouMean from 'didyoumean';
import { genericMessage } from './swal';

// export const maybeSingularize = (count, noun) => (count === 1 ? `${noun.replace('s', '')}` : `${count} ${noun}`);
export const maybeSingularize = (count: any, noun: any) => {
  if (count === 1) {
    if (noun === 'submissions') {
      return `${count} submission`;
    } else {
      return `${noun.replace('s', '')}`;
    }
  } else {
    return `${count} ${noun}`;
  }
};
// generate rows depending on whether we need to add or substract rows, prefill some
// SERVERSIDE, add trim or add clientside!
export const generateRows = (columns: any, formValues: any, numberToAdd: any) => {
  let rows: any[] = [];
  for (let i = 0; i < numberToAdd; i++) {
    for (let j = 0; j < columns.length; j++) {
      if (columns[j].data === 'species' || columns[j].data === 'organism') {
        rows[i] = { ...rows[i], species: formValues.species };
      } else if (columns[j].data === 'patientId' && columns[j].columnHeader === 'Cell Line Name') {
        rows[i] = { ...rows[i], specimenType: 'CellLine' };
      } else {
        rows[i] = { ...rows[i], [columns[j].data]: '' };
      }
    }
  }
  for (let j = 0; j < columns.length; j++) {
    if (columns[j].data === 'wellPosition') {
      return setWellPos(rows);
      // break
    }
  }

  return rows;
};

// Handsontable does its own validation if columns have a validator method
export const addValidatorToRegexCols = (columnFeatures: any) => {
  columnFeatures.map((element: any) => {
    if ('pattern' in element) {
      let pattern = new RegExp(element.pattern);
      element.validator = function(value: any, callback: any) {
        if (pattern.test(value)) {
          callback(true);
        } else {
          callback(false);
        }
      };
    }
  });
  return columnFeatures;
};

// pre-filling WellPosition for a plate of 96 wells
// times = how many times bigger is the #samples than the plate rows (8 A-H) -
// how many columns will have to be filled, used as end condition
// i = counter indicating how often I stepped through A-H
// plateColIndex = plate column
export const setWellPos = (rows: any) => {
  let plateRows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  let plateColsLength = 12;

  let numPlates = Math.ceil(rows.length / plateRows.length);
  let i = 0;

  // multiply available plateRows by how many plates will be filled in this submission
  for (let k = 0; k < numPlates; k++) {
    plateRows = plateRows.concat(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']);
  }
  let plateColIndex = 1;
  let rowCounter = 0;
  //  step through as many plates as you have to
  while (i < numPlates) {
    // fill rows first
    for (let j = 0; j < plateRows.length; j++) {
      // if rows A-H have been filled, flip colIndex
      if (rowCounter === 8) {
        rowCounter = 0;
        plateColIndex += 1;
      }
      // if colIndes reaches 13, all wells have been filled, colIndex flips back to 1 and a new plate is filled
      if (plateColIndex === 13) {
        plateColIndex = 1;
      }

      if (rows[j + plateRows.length * i]) {
        // fill row at position plateRows * number of plates you did this with already
        rows[j + plateRows.length * i].wellPosition = plateRows[j] + plateColIndex;
      } else {
        break;
      }
      rowCounter++;
    }
    plateColIndex++;
    i++;
  }

  return rows;
};
// helper to compare header.formState and grid.formValues to see which columns need to be updated
// returns obj2 where it differs from obj1
// returns undefined if they are the same
export const diff = (obj1: any, obj2: any) => {
  const result: Record<string, any> = {};
  if (Object.is(obj1, obj2)) {
    return undefined;
  }
  if (!obj2 || typeof obj2 !== 'object') {
    return obj2;
  }
  Object.keys(obj1 || {})
    .concat(Object.keys(obj2 || {}))
    .forEach((key) => {
      if (obj2[key] !== obj1[key] && !Object.is(obj1[key], obj2[key])) {
        result[key] = obj2[key];
      }
      if (typeof obj2[key] === 'object' && typeof obj1[key] === 'object') {
        const value = diff(obj1[key], obj2[key]);
        if (value !== undefined) {
          result[key] = value;
        }
      }
    });
  return result;
};

// update rows on #samples change without losing data
export const updateRows = (formValues: any, grid: any) => {
  let newNumOfSamples = formValues.number_of_samples;
  let oldNumOfSamples = grid.form.number_of_samples;
  let rows: any[] = [];
  let numOfRowsToGen = newNumOfSamples - oldNumOfSamples;
  let newRows;
  if (numOfRowsToGen > 0) {
    rows = grid.rows;
    newRows = generateRows(grid.columnFeatures, formValues, numOfRowsToGen);
    rows = rows.concat(newRows);
  } else {
    for (let i = 0; i < newNumOfSamples; i++) {
      rows[i] = grid.rows[i];
    }
  }
  return setWellPos(rows);
};

export const getEmptyColumns = (columnFeatures: any, rows: any, hiddenColumns: any) => {
  let emptyColumns = new Set();
  for (let i = 0; i < columnFeatures.length; i++) {
    for (let j = 0; j < rows.length; j++) {
      if (!rows[j][columnFeatures[i].data] && columnFeatures[i].optional === false) {
        if (hiddenColumns.includes(i)) {
          continue;
        }
      }
      if (
        hiddenColumns &&
        (columnFeatures[i].columnHeader === 'CMO Patient Id' || columnFeatures[i].columnHeader === 'Normalized Patient Id')
      ) {
        continue;
      } else if (columnFeatures[i].type === 'checkbox') {
        continue;
      } else if (columnFeatures[i].optional === false && !rows[j][columnFeatures[i].data]) {
        emptyColumns.add(columnFeatures[i].columnHeader);
      }
    }
  }

  return emptyColumns;
};

// export const getEmptyRows = (grid) => {
//     let emptyColumns = new Set();
//     console.log(grid.rows);

//     grid.rows.forEach((row) => {
//         console.log(row);
//     });

//     return emptyColumns;
// };

export const generateAdditionalRowData = (columnFeatures: any, formValues: any, prevRowNumber: any, newRowNumber: any) => {
  let columnFeaturesCopy: any[] = [];
  columnFeatures.map((element: any, index: any) => {
    columnFeaturesCopy[index] = { data: '', columnHeader: '' };
    columnFeaturesCopy[index].data = element.data;
    columnFeaturesCopy[index].columnHeader = element.columnHeader;
    columnFeaturesCopy[index].type = element.type;
  });
  // send only data and columnHeader values to api
  let columnFeaturesJson = JSON.stringify(columnFeaturesCopy);
  let formValuesJson = JSON.stringify(formValues);
  let data = {
    columnFeatures: columnFeaturesJson,
    formValues: formValuesJson,
    prevRowNumber: prevRowNumber,
    newRowNumber: newRowNumber,
  };
  return data;
};

// generate data object to send to sample-rec-backend for
// partial submission save or banked sample
export const generateSubmitData = (state: any, isPartial = false) => {
  let data = {
    submissionType: '',
    gridValues: '',
    formValues: '',
    transactionId: '',
    id: '',
  };
  if (!isPartial) {
    data.transactionId = String(getTransactionId());
    data.id = state.submissions.submissionToEdit ? state.submissions.submissionToEdit._id : undefined;
  }

  let rowsWithIndex = rowsWithRowIndex(state.upload.grid.rows);
  data.submissionType = state.upload.grid.gridType;
  data.gridValues = JSON.stringify(rowsWithIndex);
  data.formValues = JSON.stringify(state.upload.grid.form);

  return data;
};

export const getCohortServiceId = (serviceId: any) => {
  // already a cohort, increment id
  if (serviceId.includes('_')) {
    const originalId = serviceId.split('_')[0];
    let cohortNum = parseInt(serviceId.split('_')[1]);
    const newCohort = cohortNum + 1;
    return `${originalId}_${newCohort}`;
  }
  return `${serviceId}_2`;
};

export const rowsWithRowIndex = function(rows: any) {
  for (let i = 0; i < rows.length; i++) {
    rows[i].rowIndex = i + 1;
  }
  return rows;
};

// PROMOTE
export const isEqual = function(value: any, other: any) {
  // Get the value type
  var type = Object.prototype.toString.call(value);

  // If the two objects are not the same type, return false
  if (type !== Object.prototype.toString.call(other)) return false;

  // If items are not an object or array, return false
  if (['[object Array]', '[object Object]'].indexOf(type) < 0) return false;

  // Compare the length of the length of the two items
  var valueLen = type === '[object Array]' ? value.length : Object.keys(value).length;
  var otherLen = type === '[object Array]' ? other.length : Object.keys(other).length;
  if (valueLen !== otherLen) return false;

  // Compare two items
  var compare = function(item1: any, item2: any) {
    // Get the object type
    var itemType = Object.prototype.toString.call(item1);

    // If an object or array, compare recursively
    if (['[object Array]', '[object Object]'].indexOf(itemType) >= 0) {
      if (!isEqual(item1, item2)) return false;
    }

    // Otherwise, do a simple comparison
    else {
      // If the two items are not the same type, return false
      if (itemType !== Object.prototype.toString.call(item2)) return false;

      // Else if it's a function, convert to a string and compare
      // Otherwise, just compare
      if (itemType === '[object Function]') {
        if (item1.toString() !== item2.toString()) return false;
      } else {
        if (item1 !== item2) return false;
      }
    }
  };

  // Compare properties
  if (type === '[object Array]') {
    for (var i = 0; i < valueLen; i++) {
      if (compare(value[i], other[i]) === false) return false;
    }
  } else {
    for (var key in value) {
      if (value.hasOwnProperty(key)) {
        if (compare(value[key], other[key]) === false) return false;
      }
    }
  }

  // If nothing failed, return true
  return true;
};

// PROMOTE END

// find submission in user (or all if current user is member/super) submission
export const findSubmission = (submissions: any, submissionId: any) => {
  for (let i = 0; i < submissions.length; i++) {
    if (submissions[i].id === submissionId) {
      return submissions[i];
    }
  }
};

// ROW NUMBER  DECREASE (INCREASE HANDLED IN API)
export const decreaseRowNumber = (rows: any, change: any) => {
  for (let i = 0; i > change; i--) {
    rows.pop();
  }
  return rows;
};

/*------------ PATIENT ID HANDLING ------------*/
// make sure MRNs are always redacted and all depending fields handled accordingly
// todo deprecated
export const redactMRN = (rows: any, index: any, crdbId: any, msg: any, sex: any) => {
  rows[index].cmoPatientId = crdbId.length > 0 ? 'C-' + crdbId : '';
  rows[index].patientId = msg;
  rows[index].normalizedPatientId = msg;
  if (sex !== '') {
    rows[index].gender = sex === 'Female' ? 'F' : 'M';
  }
  return rows;
};

export const redactMRNs = (rows: any, ids: any) => {
  let updatedRows = JSON.parse(JSON.stringify(rows));
  ids.forEach((element: any) => {
    if (isMRN(element.patientId)) {
      updatedRows[element.gridRowIndex].cmoPatientId = '';
      updatedRows[element.gridRowIndex].patientId = '';
      updatedRows[element.gridRowIndex].normalizedPatientId = '';
      updatedRows[element.gridRowIndex].gender = '';
    }
  });
  return updatedRows;
};

export const redactMRNsFromGrid = (grid: any) => {
  console.log(Config.MRN_REDACTED_STRING);

  grid.rows.forEach((element: any) => {
    if (/^[0-9]{8}$/.test(element.patientId.trim())) {
      element.patientId = Config.MRN_REDACTED_STRING;
    }
  });
  return grid;
};

export const clearIds = (rows: any, ids: any) => {
  let updatedRows = JSON.parse(JSON.stringify(rows));
  ids.forEach((idElement: any) => {
    if (!idElement.patientId) {
      updatedRows[idElement.gridRowIndex].patientId = '';
      updatedRows[idElement.gridRowIndex].cmoPatientId = '';
      updatedRows[idElement.gridRowIndex].normalizedPatientId = '';
    }
  });
  return updatedRows;
};

// handsontable changes elements are arrays like ['columnId', oldValue, newValue]
export const getPatientIdsFromChanges = (changes: any, idType: any) => {
  // TODO add username, either original submission or logged in
  let ids: any[] = [];
  changes.forEach((element: any) => {
    if (element.includes('patientId')) {
      let patientId = element[3].replace(/\s/g, '');
      let regex = new RegExp(idType.pattern);
      let confirmedIdType = idType.columnHeader;
      let isValidId = regex.test(patientId) || patientId === '' || /^[0-9]{8}$/.test(patientId);
      if (!isValidId) {
        patientId = '';
      } else {
        if (/^[0-9]{8}$/.test(patientId)) {
          confirmedIdType = 'MRN';
        }
      }
      ids.push({ patientId: patientId, gridRowIndex: element[0], idType: confirmedIdType });
    }
  });
  return ids;
};

export const setPatientIds = (rows: any, ids: any) => {
  let updatedRows = JSON.parse(JSON.stringify(rows));
  ids.forEach((idElement: any) => {
    let updatedRow = updatedRows[idElement.gridRowIndex];
    try {
      updatedRow.patientId = idElement.finalPatientId;
      updatedRow.cmoPatientId = idElement.cmoPatientId;
      updatedRow.normalizedPatientId = idElement.normalizedPatientId;
      if ('sex' in idElement) updatedRow.gender = idElement.sex;
    } catch (error) {
      console.log(error);
    }
  });
  return updatedRows;
};

export const createPatientId = (rows: any, index: any, crdbId: any, normalizedPatientID: any) => {
  rows[index].cmoPatientId = crdbId.length > 0 ? 'C-' + crdbId : '';
  rows[index].normalizedPatientId = normalizedPatientID;
  return rows;
};
/*------------------------------------------------------------------------*/

/*------------ INDEX HANDLING ------------*/
//  barcode hash is saved in colFeatures.index when index is part of the getCols response
export const findIndexMatch = (grid: any, colIndex: any, indexId: any) => {
  let barcodes = grid.columnFeatures[colIndex].barcodeHash;
  // case insensitive key retrieval
  let matchedId = Object.keys(barcodes).find((key) => key.toLowerCase() === indexId.toLowerCase());

  return { index: matchedId || '', indexSeq: matchedId ? (barcodes as any)[matchedId] : undefined };
};

/*------------------------------------------------------------------------*/

export const translateTumorType = (tumorTypes: any, oldValue: any, newValue: any) => {
  // covering for no oncotree data, because we don't really care on our end
  if (tumorTypes.length === 0) {
    return newValue;
  }
  let translatedTumorType = '';
  //  clear
  if (newValue === '') {
    translatedTumorType = '';
  }
  // normal
  if (newValue === 'Normal') {
    return 'Normal';
  }
  // unknown
  if (newValue === 'Unknown') {
    return 'Unknown';
  }
  //  translate to ID
  else {
    let tumorId = '';
    for (let i = 0; i < tumorTypes.length; i++) {
      let el = tumorTypes[i];
      if (el === 'Normal') {
        continue;
      }
      let id = el.split(/ ID: /)[1];

      if (el === newValue || id === newValue.toUpperCase()) {
        tumorId = el.split(/ ID: /)[1];
        break;
      }
    }
    translatedTumorType = tumorId === '' ? 'ONCONOTFOUND' : tumorId;
  }
  return translatedTumorType;
};

const isValidTumorType = (tumorTypes: any, newValue: any) => {
  // tumorTypes === [] to ignore validation when oncotree data is empty because we don't really care
  if (newValue === '' || newValue === 'Normal' || tumorTypes.length === 0) {
    return true;
  } else {
    let matches = tumorTypes.filter((element: any) => element.includes(newValue));
    if (matches.length > 0) {
      return true;
    } else {
      return false;
    }

  // UNREACHABLE CODE
  //   for (let i = 0; i < tumorTypes.length; i++) {
  //     let el = tumorTypes[i];
  //     let id = el.split(/ ID: /)[1];

  //     if (el === newValue || id === newValue.toUpperCase()) {
  //       return true;
  //     }
  //   }
  // }
  // return false;
  }
};

export const appendAssay = (oldValue: any, newValue: any, assays: any) => {
 
  const sortedAssays = [...assays].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
 
  // Clear
  if (newValue === '' || newValue === 'Assay Selection' || newValue === '_') {
    if (oldValue === '') {
      return '';
    } else {
      newValue = '';
    }
  }
 
  // Append or Delete
  let appendedAssay = '';
  let finalAssay = new Set<string>([]);
  if (oldValue === '') {
    appendedAssay = newValue;
  } else if (newValue === '') {
    return oldValue;
  } else {
    // Split old and new values into arrays
    let oldAssayValues = oldValue.split(';');
    let newAssayValues = newValue.split(';');
    // Determine if we are appending or deleting
    if (newAssayValues.every((val: any) => oldAssayValues.includes(val))) {
      // Deleting: Keep only the new values
      appendedAssay = newAssayValues.join(';');
    } else {
      
      // Appending: Add new values to old values
      appendedAssay = oldValue + ';' + newValue;
      appendedAssay = appendedAssay.replace(/[;]+/g, ';').trim();
    }
  }
  let assayValues = appendedAssay.split(';');
  for (let i = 0; i < assayValues.length; i++) {
    const assay = assayValues[i];
    if (assays.includes(assay)) {
      finalAssay.add(assay);
    }
  }
  // Sort the final assays alphabetically before returning
  const sortedFinalAssays = [...finalAssay].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  return sortedFinalAssays.join(';');
};   

/*------------ AUTOFILL ------------*/
//  Fills sex for identical patients
// TODO
// fill de-identified ids as well!
export const autoFillGridBasedOnInput = (changes: any, grid: any) => {
  return new Promise((resolve) => {
    let autofilledChanges = changes;
    let autofilledGrid = grid;
    let result = { autofilledChanges, autofilledGrid };

    // autofill sex if patientId is duplicated and has sex associated already
    const patientIdChanges = changes.filter((element: any) => element.includes('patientId'));
    if (patientIdChanges) {
      changes.forEach((changeElement: any) => {
        let changedRow = changeElement[0];
        let newValue = changeElement[3];
        if ('gender' in grid.rows[changedRow]) {
          let rowWithSamePatientId = grid.rows.find((element: any) => element.patientId === newValue && element.gender !== '');
          if (rowWithSamePatientId) {
            autofilledGrid.rows[changedRow].gender = rowWithSamePatientId.gender;
          }
        }
      });
    }
    const sampleClassChanges = changes.filter((element: any) => element.includes('sampleClass'));
    if (sampleClassChanges) {
      changes.forEach((changeElement: any) => {
        let changedRow = changeElement[0];
        let newValue = changeElement[3];
        if ('cancerType' in grid.rows[changedRow]) {
          let overrideTumorType =
            autofilledGrid.rows[changedRow].cancerType === '' || autofilledGrid.rows[changedRow].cancerType === 'Normal';
          //   let rowWithSamePatientId = grid.rows.find((element) => element.patientId === newValue && element.gender !== '');
          if (newValue === 'Unknown Tumor' && overrideTumorType) {
            autofilledGrid.rows[changedRow].cancerType = 'OTHER';
          }
        }
      });
    }
    resolve(result);
  });
};

/*------------ VALIDATION ------------*/
// Validation for all the fields where a pattern/validator approach can't be used
// unique values (patientid, samplename)
// tumortype
// index
// assay
// drodpown selection restricted to picklist (if done through handsontable, validation experience very different from overall user experience)
export const validateGrid = (changes: any, grid: any) => {
  return new Promise((resolve) => {
    console.log(grid);

    let updatedGrid = JSON.parse(JSON.stringify(grid));

    let errors = new Set<string>([]);
    let affectedRows = new Set<any>([]);

    for (let i = 0; i < changes.length; i++) {
      // empties are fine, this isn't submit
      let newValue = changes[i][3];
      let oldValue = changes[i][2];
      if (newValue === '') {
        continue;
      }
      let rowIndex = changes[i][0];
      let columnName = changes[i][1];

      let columnIndex = updatedGrid.columnFeatures.findIndex((c: any) => c.data === columnName);
      if (columnIndex === -1) {
        errors.add(
          'The number of columns you tried to paste is larger than the number of columns on the current grid. The surplus got cut off.'
        );
        continue;
      }
      let columnHeader = updatedGrid.columnFeatures[columnIndex].name;

      // userid, samplename duplicate check
      if (columnName === 'userId') {
        let count = 0;
        for (let j = 0; j < updatedGrid.rows.length; j++) {
          if (updatedGrid.rows[j].userId.toLowerCase() === newValue.toLowerCase()) {
            count++;
          }
        }
        let valid = count <= 1;
        if (!valid) {
          affectedRows.add(rowIndex + 1);
          console.log(updatedGrid.columnFeatures[columnIndex]);

          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].uniqueError);
          updatedGrid.rows[rowIndex][columnName] = '';
          continue;
        }
        // "sample" not allowed in this id
        if (newValue.toLowerCase().includes('sample') || newValue.toLowerCase().includes('igo-')) {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].containsSampleError);
          updatedGrid.rows[rowIndex][columnName] = '';
          continue;
        }

        // sampleid cannot have preceding zeros
        if (newValue.charAt(0) === '0') {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].precedingZerosError);
          updatedGrid.rows[rowIndex][columnName] = '';
          continue;
        }
      }

      if (columnName === 'cancerType') {
        let translatedTumorType = translateTumorType(updatedGrid.columnFeatures[columnIndex].source, oldValue, newValue);
        let isValid = isValidTumorType(updatedGrid.columnFeatures[columnIndex].source, translatedTumorType);
        if (!isValid) {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].error);
          updatedGrid.rows[rowIndex][columnName] = '';
        } else updatedGrid.rows[rowIndex][columnName] = translatedTumorType;

        continue;
      }
      // TODO error handling, assays are the only dropdown users can append in the grid
      if (columnName === 'assay') {
        let assays = updatedGrid.columnFeatures[columnIndex].source;
        let assay = appendAssay(oldValue, newValue, assays);
        updatedGrid.rows[rowIndex][columnName] = assay;
        continue;
      }
      if (columnName === 'index') {
        let indexResult = findIndexMatch(updatedGrid, columnIndex, newValue);
        if (indexResult.index === '') {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].error);
          updatedGrid.rows[rowIndex][columnName] = '';
          updatedGrid.rows[rowIndex].indexSequence = '';
        } else {
          updatedGrid.rows[rowIndex][columnName] = indexResult.index;
          updatedGrid.rows[rowIndex].indexSequence = indexResult.indexSeq;
        }
        continue;
      }

      if ('pattern' in updatedGrid.columnFeatures[columnIndex]) {
        let pattern = new RegExp(updatedGrid.columnFeatures[columnIndex].pattern);
        let isValidMrnAsPatientId = columnName === 'patientId' && isMRN(newValue);
        if (!isValidMrnAsPatientId && !pattern.test(newValue)) {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].error);
          updatedGrid.rows[rowIndex][columnName] = '';
        }
        continue;
      }

      if ('source' in updatedGrid.columnFeatures[columnIndex]) {
        if (!updatedGrid.columnFeatures[columnIndex].source.includes(newValue)) {
          affectedRows.add(rowIndex + 1);
          errors.add(columnHeader + ': ' + updatedGrid.columnFeatures[columnIndex].error);
          updatedGrid.rows[rowIndex][columnName] = '';
        }
        continue;
      }
    }

    resolve({
      grid: updatedGrid,
      errorMessage: [...errors],
      affectedRows: [...affectedRows],
      numErrors: errors.size,
    });
  });
};

// compare grid and header for inconsistencies, detects if user changed header values but did not re-generate grid
export const checkGridAndForm = (form: any, grid: any) => {
  let errors = new Set<string>([]);

  let result = { success: true, message: '' };
  if (
    !(form.serviceId === undefined && grid.serviceId === undefined) &&
    'IGO-' + form.serviceId !== grid.serviceId &&
    form.serviceId !== grid.serviceId
  ) {
    console.log(form.serviceId);
    console.log(grid.serviceId);

    errors.add(`iLabs Service ID: '${form.serviceId}' vs. '${grid.serviceId}'`);
  }

  if (form.material !== grid.material) {
    errors.add(`Material: '${form.material}' vs. '${grid.material}'`);
  }

  if (form.application !== grid.application) {
    errors.add(`Application: '${form.application}' vs. '${grid.application}'`);
  }

  if (form.species !== grid.species) {
    errors.add(`Species: '${form.species}' vs. '${grid.species}'`);
  }
  if (form.patientIdType !== grid.patientIdType) {
    errors.add(
      `Patient ID Type: 
        '${form.patientIdType}'
         vs. 
        '${grid.patientIdType}'`
    );
  }

  if (form.patientIdTypeSpecified !== grid.patientIdTypeSpecified) {
    errors.add(
      `Patient ID Type (specified): 
        '${form.patientIdTypeSpecified}'
         vs. 
        '${grid.patientIdTypeSpecified}'`
    );
  }
  if (form.groupingChecked !== grid.groupingChecked) {
    errors.add(
      `Groups pairs or replicates: 
        '${form.groupingChecked ? 'yes' : 'no'}'
         vs. 
        '${grid.groupingChecked ? 'yes' : 'no'}'`
    );
  }

  if (form.container !== grid.container) {
    errors.add('Container: ' + form.container + ' vs. ' + grid.container);
  }

  if (form.species !== grid.species) {
    errors.add('Species: ' + form.species + ' vs. ' + grid.species);
  }

  if (errors.size > 0) {
    return { success: false, message: buildErrorMessage(errors) };
  }
  return result;
};

export const buildErrorMessage = (errors: any) => {
  let message = '';
  errors.forEach((a: any) => (message = message.concat('<br>' + a + '<br>')));
  return message;
};

/*------------------------------------------------------------------------*/
export const getTransactionId = () => {
  let now = Date.now();
  let transactionId = Math.floor(now / 1000);
  return transactionId;
};

export const parseDate = (mongooseDate: any) => {
  let date = new Date(mongooseDate * 1000);
  let minutes = (date.getMinutes() < 10 ? '0' : '') + date.getMinutes();
  let humanReadable = `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} at ${date.getHours()}:${minutes}`;
  return humanReadable;
};

export const isMRN = (patientId: any) => /^[0-9]{8}$/.test(patientId.trim());

export const guessMatch = (value: any, options: any) => {
  console.log(options);

  // input too short to reasonably guess
  if (value.length < 3) return undefined;
  // lowerCase, remove spaces and _
  let normalizedValue = value.toLowerCase().replace(/_|\s/g, '');
  // is there a pretty similar match?
  let slightlyNormalizedMatch = options.find(function(el: any) {
    return el.toLowerCase().replace(/_|\s/g, '') === normalizedValue;
  });
  if (slightlyNormalizedMatch) return slightlyNormalizedMatch;
  // is there a misspelled match? (using didYouMean library (using levenshtein distance))
  let didYouMeanMatch = didYouMean(value, options);
  if (didYouMeanMatch) return didYouMeanMatch;
  // for more adventures matches, return error but show 'did you mean ..?' message
  let adventureGuesses: any[] = [];
  // does an option include the value as a substring?
  let guesses = options.filter(function(el: any) {
    return el
      .toLowerCase()
      .replace(/_|\s/g, '')
      .includes(normalizedValue);
  });
  if (guesses.length > 0) adventureGuesses = guesses;
  // okay, I give up. maybe the first two characters are identical? (leads to very few false positives)
  else {
    let lastResort = options.filter(function(el: any) {
      return (
        el
          .toLowerCase()
          .replace(/_|\s/g, '')
          .substring(0, 2) === normalizedValue.substring(0, 2)
      );
    });
    if (lastResort.length > 0) adventureGuesses = lastResort;
  }
  if (adventureGuesses.length > 0) {
    let message = `We could not find a perfect match for capture panel <strong>${value}</strong>. 
        Did you mean <strong>${adventureGuesses.join(' or ')}</strong>? 
        If so, please replace. If not, please check with your PI or reach out to zzPDL_SKI_IGO_Sample_and_Project_Management@mskcc.org.`;
    genericMessage('info', message);
  }
  return undefined;
};
