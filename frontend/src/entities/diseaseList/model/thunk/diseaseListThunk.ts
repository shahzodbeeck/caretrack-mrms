import {createAsyncThunk} from "@reduxjs/toolkit";
import {headers, useHttp} from "shared/api/base";

export const fetchDiseaseList = createAsyncThunk(
    "diseaseListSlice/fetchDiseaseList",
    (search?: string) => {
        const {request} = useHttp();
        const query = search ? `?search=${encodeURIComponent(search)}` : "";
        return request({url: `diseases/${query}`, headers: headers()});
    }
);

export const deleteDisease = createAsyncThunk(
    "diseaseListSlice/deleteDisease",
    (id: number) => {
        const {request} = useHttp();
        return request({url: `diseases/${id}/`, method: "DELETE", headers: headers(), isJson: false});
    }
);

export const createDisease = createAsyncThunk(
    "diseaseListSlice/createDisease",
    (data: any) => {
        const {request} = useHttp();
        return request({
            url: "diseases/",
            method: "POST",
            body: JSON.stringify(data),
            headers: headers(),
        });
    }
);

export const updateDisease = createAsyncThunk(
    "diseaseListSlice/updateDisease",
    ({id, data}: { id: number; data: any }) => {
        const {request} = useHttp();
        return request({
            url: `diseases/${id}/`,
            method: "PATCH",
            body: JSON.stringify(data),
            headers: headers(),
        });
    }
);
