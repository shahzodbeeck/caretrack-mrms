import {StateSchema} from "app/providers/storeProvider/config/stateSchema";

export const getDiseaseListData = (state: StateSchema) => state.diseaseListSlice?.data;
export const getDiseaseListLoading = (state: StateSchema) => state.diseaseListSlice?.loading;
export const getDiseaseListError = (state: StateSchema) => state.diseaseListSlice?.error;
