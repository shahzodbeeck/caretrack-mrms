import {createSlice} from "@reduxjs/toolkit";
import {DoctorListSchema} from "../types/doctorListSchema";
import {fetchDoctorList} from "../thunk/doctorListThunk";

const initialState: DoctorListSchema = {
    data: [],
    loading: false,
    error: undefined,
    search: "",
};

const doctorListSlice = createSlice({
    name: "doctorListSlice",
    initialState,
    reducers: {
        setSearch: (state, action) => {
            state.search = action.payload;
        },
        removeDoctor: (state, action) => {
            state.data = state.data.filter(d => d.id !== action.payload);
        },
    },
    extraReducers: builder =>
        builder
            .addCase(fetchDoctorList.pending, (state) => {
                state.loading = true;
                state.error = undefined;
            })
            .addCase(fetchDoctorList.fulfilled, (state, action) => {
                state.data = action.payload?.results || action.payload || [];
                state.loading = false;
            })
            .addCase(fetchDoctorList.rejected, (state) => {
                state.loading = false;
                state.error = "error";
            }),
});

export const {reducer: doctorListReducer} = doctorListSlice;
export const {actions: doctorListActions} = doctorListSlice;
