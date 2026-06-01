import {createSlice} from "@reduxjs/toolkit";
import {DiseaseListSchema} from "../types/diseaseListSchema";
import {fetchDiseaseList} from "../thunk/diseaseListThunk";

const initialState: DiseaseListSchema = {
    data: [],
    loading: false,
    error: undefined,
    search: "",
};

const diseaseListSlice = createSlice({
    name: "diseaseListSlice",
    initialState,
    reducers: {
        setSearch: (state, action) => {
            state.search = action.payload;
        },
        removeDisease: (state, action) => {
            state.data = state.data.filter(d => d.id !== action.payload);
        },
    },
    extraReducers: builder =>
        builder
            .addCase(fetchDiseaseList.pending, (state) => {
                state.loading = true;
                state.error = undefined;
            })
            .addCase(fetchDiseaseList.fulfilled, (state, action) => {
                state.data = action.payload?.results || action.payload || [];
                state.loading = false;
            })
            .addCase(fetchDiseaseList.rejected, (state) => {
                state.loading = false;
                state.error = "error";
            }),
});

export const {reducer: diseaseListReducer} = diseaseListSlice;
export const {actions: diseaseListActions} = diseaseListSlice;
