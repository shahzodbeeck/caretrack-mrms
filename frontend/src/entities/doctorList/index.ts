export type {Doctor, DoctorListSchema} from "./model/types/doctorListSchema";
export {doctorListReducer, doctorListActions} from "./model/slice/doctorListSlice";
export {fetchDoctorList, deleteDoctor, createDoctor, updateDoctor} from "./model/thunk/doctorListThunk";
export {getDoctorListData, getDoctorListLoading, getDoctorListError} from "./model/selector/doctorListSelector";
