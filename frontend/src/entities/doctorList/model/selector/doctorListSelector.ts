import {StateSchema} from "app/providers/storeProvider/config/stateSchema";

export const getDoctorListData = (state: StateSchema) => state.doctorListSlice?.data;
export const getDoctorListLoading = (state: StateSchema) => state.doctorListSlice?.loading;
export const getDoctorListError = (state: StateSchema) => state.doctorListSlice?.error;
export const getDoctorListSearch = (state: StateSchema) => state.doctorListSlice?.search;
