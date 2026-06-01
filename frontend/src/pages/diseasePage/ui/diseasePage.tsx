import React, {useCallback, useEffect, useState} from 'react';
import {useSelector} from "react-redux";
import classNames from "classnames";

import {Table} from "shared/ui/table";
import {Button} from "shared/ui/button";
import {Modal} from "shared/ui/modal";
import {Input} from "shared/ui/input";
import {Select} from "shared/ui/select";
import {
    DynamicModuleLoader,
    ReducersList
} from "shared/lib/components/DynamicModuleLoader/DynamicModuleLoader";
import {useAppDispatch} from "shared/lib/hooks/useAppDispatch/useAppDispatch";
import {DeleteModal} from "features/deleteModal/ui/DeleteModal";
import {alertAction} from "entities/alert/model/slice/alertSlice";

import {
    Disease,
    diseaseListReducer,
    fetchDiseaseList,
    getDiseaseListData,
    getDiseaseListLoading,
    diseaseListActions,
} from "entities/diseaseList";
import {headers, useHttp} from "shared/api/base";

import cls from "./diseasePage.module.sass";

const reducers: ReducersList = {
    diseaseListSlice: diseaseListReducer
};

const severityOptions = [
    {id: 'mild', name: 'Mild'},
    {id: 'moderate', name: 'Moderate'},
    {id: 'severe', name: 'Severe'},
    {id: 'critical', name: 'Critical'},
];

export const DiseasePage = () => {
    const {request} = useHttp();
    const dispatch = useAppDispatch();
    const diseases = useSelector(getDiseaseListData);
    const loading = useSelector(getDiseaseListLoading);

    const [modalActive, setModalActive] = useState(false);
    const [deleteActive, setDeleteActive] = useState(false);
    const [activeItem, setActiveItem] = useState<Disease | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [search, setSearch] = useState("");

    const [icdCode, setIcdCode] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [severity, setSeverity] = useState("");
    const [patientId, setPatientId] = useState("");
    const [notes, setNotes] = useState("");

    const [patients, setPatients] = useState<any[]>([]);

    useEffect(() => {
        dispatch(fetchDiseaseList());
        request({url: "user/patient/", headers: headers()})
            .then((res: any) => setPatients(res?.results || res || []));
    }, [dispatch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(fetchDiseaseList(search));
        }, 300);
        return () => clearTimeout(timer);
    }, [search, dispatch]);

    const resetForm = () => {
        setIcdCode("");
        setName("");
        setDescription("");
        setSeverity("");
        setPatientId("");
        setNotes("");
        setEditMode(false);
        setActiveItem(null);
    };

    const openAddModal = () => {
        resetForm();
        setModalActive(true);
    };

    const openEditModal = (item: Disease) => {
        setActiveItem(item);
        setEditMode(true);
        setIcdCode(item.icd_code);
        setName(item.name);
        setDescription(item.description);
        setSeverity(item.severity);
        setPatientId(String(item.patient));
        setNotes(item.notes || "");
        setModalActive(true);
    };

    const onSubmit = () => {
        const data = {
            icd_code: icdCode,
            name,
            description,
            severity,
            patient: Number(patientId),
            notes,
        };

        const url = editMode && activeItem
            ? `diseases/${activeItem.id}/`
            : "diseases/";
        const method = editMode ? "PATCH" : "POST";

        request({url, method, body: JSON.stringify(data), headers: headers()})
            .then(() => {
                setModalActive(false);
                resetForm();
                dispatch(fetchDiseaseList());
                dispatch(alertAction.onAddAlertOptions({
                    type: "success",
                    status: true,
                    msg: editMode ? "Diagnosis updated" : "Diagnosis added"
                }));
            })
            .catch(() => {
                dispatch(alertAction.onAddAlertOptions({
                    type: "error",
                    status: true,
                    msg: "Error occurred"
                }));
            });
    };

    const onDelete = () => {
        if (!activeItem) return;
        request({url: `diseases/${activeItem.id}/`, method: "DELETE", headers: headers(), isJson: false})
            .then(() => {
                dispatch(diseaseListActions.removeDisease(activeItem.id));
                setDeleteActive(false);
                setActiveItem(null);
                dispatch(alertAction.onAddAlertOptions({
                    type: "success",
                    status: true,
                    msg: "Diagnosis deleted"
                }));
            });
    };

    const getSeverityClass = (sev: string) => {
        return cls[`diseasePage__severity--${sev}`] || '';
    };

    const patientOptions = patients.map(p => ({
        id: p.id,
        name: `${p.name} ${p.surname}`
    }));

    const renderList = useCallback(() => {
        return diseases?.map((item, index) => (
            <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.icd_code}</td>
                <td>{item.name}</td>
                <td>
                    <span className={classNames(cls.diseasePage__severity, getSeverityClass(item.severity))}>
                        {item.severity}
                    </span>
                </td>
                <td>{item.patient_name || '-'}</td>
                <td>{item.doctor_name || '-'}</td>
                <td>{item.diagnosed_date}</td>
                <td>
                    <i
                        className={classNames("fa-solid fa-pen", cls.diseasePage__edit)}
                        onClick={() => openEditModal(item)}
                    />
                    <i
                        className={classNames("fa-solid fa-times", cls.diseasePage__delete)}
                        onClick={() => {
                            setActiveItem(item);
                            setDeleteActive(true);
                        }}
                    />
                </td>
            </tr>
        ));
    }, [diseases]);

    return (
        <DynamicModuleLoader reducers={reducers}>
            <div className={cls.diseasePage}>
                <div className={cls.diseasePage__header}>
                    <div>
                        <h2 className={cls.diseasePage__title}>Diagnoses</h2>
                        <p className={cls.diseasePage__sub}>{diseases?.length || 0} diagnosis records</p>
                    </div>
                    <div className={cls.diseasePage__actions}>
                        <div className={cls.diseasePage__searchWrap}>
                            <i className="fa-solid fa-magnifying-glass"/>
                            <input
                                className={cls.diseasePage__search}
                                placeholder="Search by ICD code, name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <Button onClick={openAddModal}><i className="fa-solid fa-plus"/> New diagnosis</Button>
                    </div>
                </div>
                <div className={cls.diseasePage__card}>
                    <Table>
                        <thead>
                        <tr>
                            <th>#</th>
                            <th>ICD Code</th>
                            <th>Name</th>
                            <th>Severity</th>
                            <th>Patient</th>
                            <th>Doctor</th>
                            <th>Diagnosed</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {renderList()}
                        </tbody>
                    </Table>
                </div>

                <Modal active={modalActive} setActive={setModalActive} title={editMode ? "Edit Diagnosis" : "Add Diagnosis"}>
                    <div className={cls.formGrid}>
                        <Input
                            name="icd_code"
                            title="ICD Code"
                            value={icdCode}
                            onChange={setIcdCode}
                            placeholder="e.g. J06.9"
                            required
                        />
                        <Input
                            name="name"
                            title="Disease Name"
                            value={name}
                            onChange={setName}
                            required
                        />
                        <Select
                            title="Severity"
                            selectOption={severity}
                            setSelectOption={setSeverity}
                            optionsData={severityOptions}
                            required
                        />
                        <Select
                            title="Patient"
                            selectOption={patientId}
                            setSelectOption={setPatientId}
                            optionsData={patientOptions}
                            required
                            autoSelect={false}
                        />
                        <Input
                            name="description"
                            title="Description"
                            value={description}
                            onChange={setDescription}
                        />
                        <Input
                            name="notes"
                            title="Notes"
                            value={notes}
                            onChange={setNotes}
                        />
                    </div>
                    <Button onClick={onSubmit}>
                        {editMode ? "Update" : "Save"}
                    </Button>
                </Modal>

                <DeleteModal active={deleteActive} setActive={() => setDeleteActive(false)} onConfirm={onDelete}/>
            </div>
        </DynamicModuleLoader>
    );
};
