import {createAsyncThunk} from "@reduxjs/toolkit";
import {headers, useHttp} from "shared/api/base";

export const fetchDoctorList = createAsyncThunk(
    "doctorListSlice/fetchDoctorList",
    (search?: string) => {
        const {request} = useHttp();
        const query = search ? `?search=${encodeURIComponent(search)}` : "";
        return request({url: `doctors/${query}`, headers: headers()});
    }
);

export const deleteDoctor = createAsyncThunk(
    "doctorListSlice/deleteDoctor",
    (id: number) => {
        const {request} = useHttp();
        return request({url: `doctors/${id}/`, method: "DELETE", headers: headers(), isJson: false});
    }
);

export const createDoctor = createAsyncThunk(
    "doctorListSlice/createDoctor",
    (data: any) => {
        const {request} = useHttp();
        return request({
            url: "doctors/",
            method: "POST",
            body: JSON.stringify(data),
            headers: headers(),
        });
    }
);

export const updateDoctor = createAsyncThunk(
    "doctorListSlice/updateDoctor",
    ({id, data}: { id: number; data: any }) => {
        const {request} = useHttp();
        return request({
            url: `doctors/${id}/`,
            method: "PATCH",
            body: JSON.stringify(data),
            headers: headers(),
        });
    }
);
