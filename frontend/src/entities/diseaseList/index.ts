export type {Disease, DiseaseListSchema} from "./model/types/diseaseListSchema";
export {diseaseListReducer, diseaseListActions} from "./model/slice/diseaseListSlice";
export {fetchDiseaseList, deleteDisease, createDisease, updateDisease} from "./model/thunk/diseaseListThunk";
export {getDiseaseListData, getDiseaseListLoading, getDiseaseListError} from "./model/selector/diseaseListSelector";
